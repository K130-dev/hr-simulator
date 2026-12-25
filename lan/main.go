// Local game host. No filesystem or network dependencies at runtime.
package main

import (
	_ "embed"
	"encoding/base64"
	"flag"
	"fmt"
	"html/template"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"runtime"
	"sort"
	"strings"
	"time"

	qrcode "github.com/skip2/go-qrcode"
)

//go:embed game.html
var game []byte

//go:embed join.html
var page string

var join = template.Must(template.New("join").Parse(page))

type endpoint struct {
	Name, URL, QR string
	LocalOnly     bool
}

type address struct {
	name string
	ip   net.IP
}

func addresses() []address {
	var hosts []address
	list, _ := net.Interfaces()
	for _, nic := range list {
		if nic.Flags&net.FlagUp == 0 || nic.Flags&net.FlagBroadcast == 0 {
			continue
		}
		entries, _ := nic.Addrs()
		for _, entry := range entries {
			ip, _, err := net.ParseCIDR(entry.String())
			if err == nil && ip.To4() != nil && ip.IsPrivate() {
				hosts = append(hosts, address{nic.Name, ip})
			}
		}
	}
	rank := func(s string) int {
		s = strings.ToLower(s)
		if strings.Contains(s, "wi-fi") || strings.HasPrefix(s, "wl") || s == "en0" {
			return 0
		}
		if strings.HasPrefix(s, "en") || strings.HasPrefix(s, "eth") || strings.Contains(s, "以太网") {
			return 1
		}
		return 2
	}
	sort.SliceStable(hosts, func(i, j int) bool { return rank(hosts[i].name) < rank(hosts[j].name) })
	return hosts
}

func openBrowser(url string) error {
	switch runtime.GOOS {
	case "windows":
		return exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url).Start()
	case "darwin":
		return exec.Command("open", url).Start()
	default:
		return exec.Command("xdg-open", url).Start()
	}
}

func serve(entries []endpoint) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "no-referrer")
		host, _, _ := net.SplitHostPort(r.RemoteAddr)
		peer := net.ParseIP(host)
		if !peer.IsPrivate() && !peer.IsLoopback() {
			http.Error(w, "LAN only", http.StatusForbidden)
			return
		}
		if r.Method != "GET" && r.Method != "HEAD" {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", 405)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		switch r.URL.Path {
		case "/":
			w.Header().Set("Content-Length", fmt.Sprint(len(game)))
			w.Write(game)
		case "/join":
			join.Execute(w, entries)
		default:
			http.NotFound(w, r)
		}
	}
}

func main() {
	manual := flag.Bool("no-browser", false, "Print the page address without opening it")
	flag.Parse()
	fmt.Println("HR Simulator   |   Local Wi-Fi")
	var listeners []net.Listener
	var entries []endpoint
	for _, a := range append(addresses(), address{"localhost", net.IPv4(127, 0, 0, 1)}) {
		if a.ip.IsLoopback() && len(entries) > 0 {
			break
		}
		l, err := net.Listen("tcp4", net.JoinHostPort(a.ip.String(), "8765"))
		if err != nil {
			l, err = net.Listen("tcp4", net.JoinHostPort(a.ip.String(), "0"))
		}
		if err != nil {
			continue
		}
		url := "http://" + l.Addr().String() + "/"
		png, err := qrcode.Encode(url, qrcode.Medium, -16)
		if err != nil {
			l.Close()
			continue
		}
		listeners = append(listeners, l)
		entries = append(entries, endpoint{a.name, url, base64.StdEncoding.EncodeToString(png), a.ip.IsLoopback()})
		fmt.Printf("  %s   %s\n", a.name, url)
	}
	if len(entries) == 0 {
		fmt.Println("Cannot bind local port. Open HR-Simulator.html directly.")
		time.Sleep(8 * time.Second)
		return
	}
	srv := &http.Server{
		Handler: serve(entries), ReadHeaderTimeout: 5 * time.Second,
		WriteTimeout: 45 * time.Second, IdleTimeout: 20 * time.Second, MaxHeaderBytes: 16384,
	}
	for _, l := range listeners {
		go srv.Serve(l)
	}
	url := entries[0].URL + "join"
	fmt.Println("QR page:", url)
	fmt.Println("Keep this window open. Ctrl+C to stop.")
	if !*manual {
		openBrowser(url)
	}
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt)
	<-stop
	srv.Close()
}
