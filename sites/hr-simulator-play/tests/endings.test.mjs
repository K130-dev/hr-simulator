import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import worker, { endings } from "../worker/index.js";
import { distribution } from "../scripts/report.mjs";

const origin = "https://example.org";
const migration = readFileSync("drizzle/0000_ending_counts.sql", "utf8");
const game = readFileSync("public/index.html", "utf8").split("<script>")[1].split("</script>")[0];

function database() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(migration);
  // Exercise the same prepared statements and atomic batch as D1.
  const DB = {
    prepare: query => ({bind: (...args) => () => sql.prepare(query).run(...args)}),
    batch(steps) {
      sql.exec("BEGIN");
      try {
        steps.forEach(run => run());
        sql.exec("COMMIT");
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    }
  };
  return {
    rows: table => sql.prepare("SELECT * FROM " + table).all(),
    post: (data, headers = {}) => worker.fetch(new Request(origin + "/api/endings", {
      method:"POST", headers:{origin, "Content-Type":"application/json", ...headers},
      body: JSON.stringify(data)
    }), {DB})
  };
}

const id = n => n.toString(16).padStart(32, "0");

test("one award and one player increment per unique completion across retries", async () => {
  const {post, rows} = database();
  assert.equal(distribution(rows("ending_counts")).total, 0);
  for (let n = 0; n < 13; n++) {
    const data = {roundId:id(n), playerId:id(n < 12 ? 50 : 51), endingId:n%12};
    assert.equal((await post(data)).status, 204);
    assert.equal((await post({...data, playerId:id(66), endingId:4})).status, 204);
  }
  assert.equal(rows("counted_rounds").length, 13);
  assert.deepEqual(rows("player_counts").map(r => r.completions).sort((a,b) => a-b), [1,12]);
  const summary = distribution(rows("ending_counts"));
  assert.equal(summary.total, 13);
  assert.equal(summary.results.length, 12);
  assert.deepEqual(summary.results[0], {name:endings[0], count:2, percentage:"15.38%"});
  assert.equal(summary.results[11].percentage, "7.69%");
});

test("invalid submissions, extra personal data, cross-site requests and public reads are rejected", async () => {
  const {post, rows} = database();
  const data = {roundId:id(1), playerId:id(2), endingId:0};
  for (const invalid of [{endingId:-1}, {endingId:12}, {endingId:0.5}, {endingId:"1"},
    {playerId:"user"}, {roundId:id(2)}, {name:"x"}]) {
    assert.equal((await post({...data,...invalid})).status, 400);
  }
  assert.equal((await post(data, {origin:"https://attacker.invalid"})).status, 403);
  assert.equal((await post(data, {"Content-Type":"text/plain"})).status, 415);
  assert.equal((await post("a".repeat(200))).status, 413);
  assert.equal((await worker.fetch(new Request(origin+"/api/endings"), {})).status, 405);
  assert.equal((await worker.fetch(new Request(origin+"/api/players"), {})).status, 404);
  assert.deepEqual(rows("counted_rounds"), []);
  assert.deepEqual(rows("player_counts"), []);
  assert.deepEqual(rows("ending_counts"), []);
});

// Use the shipped engine, including its actual new-game, resume and answer paths.
// Stub only the UI and network so no test submissions can reach production.
const playable = new Script(game.replace("Fe();openLinkedCard();", `
  _e=contact=>{s.contact=contact;ue()};
  Ot=()=>false;
  Ge=Te=xe=prepareResultCard=()=>{};
  globalThis.controls={
    start:()=>sa("Local test player","female"), resume:ze,
    answer:()=>{ if(!S(s).length)ct(s);const next=S(s)[0];if(next!==undefined)s.contact=w(s,next).who;ua(1) },
    result:()=>Je(s), linked:openLinkedCard, current:()=>s
  };
`));

function session(store, reply) {
  const sent = [];
  const handlers = {};
  const el = {style:{setProperty(){}},dataset:{},classList:{remove(){}},
    close(){}, showModal(){}, replaceChildren(){}, addEventListener(){}};
  const document = {documentElement:el,body:el,querySelector:()=>el,addEventListener(){},
    baseURI:origin+"/?card=male-11#name=someone"};
  const ctx = {
    document, URL, URLSearchParams, crypto, Audio:class{}, navigator:{userAgent:""},
    window:{addEventListener(type,fn){handlers[type]=fn}},
    clearTimeout, setTimeout(){}, cancelAnimationFrame(){},
    localStorage:{
      get length(){return store.size}, key:i=>[...store.keys()][i],
      setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null, removeItem:k=>store.delete(k)
    },
    fetch(path, options) {
      assert.equal(path, "/api/endings");
      assert.equal(options.credentials, "omit");
      assert.equal(options.keepalive, true);
      const payload=JSON.parse(options.body);
      sent.push(payload);
      return reply(payload);
    }
  };
  playable.runInNewContext(ctx);
  return {...ctx.controls, sent, online:handlers.online};
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test("sixth answer counts once, partial resume, replay, archive, shared card and refresh", async () => {
  const db = database(), storage = new Map();
  const first = session(storage, db.post);
  first.start();
  for(let i=0;i<5;i++) first.answer();
  assert.equal(first.sent.length, 0);
  const second = session(storage, db.post);
  second.resume();
  assert.equal(first.current().roundId, second.current().roundId);
  second.answer();
  second.answer();
  second.result();
  second.result();
  second.linked();
  await settle();
  assert.equal(second.sent.length, 1);
  const completed = second.sent[0];
  assert.deepEqual(Object.keys(completed).sort(), ["endingId","playerId","roundId"]);
  assert.equal(completed.endingId, second.current().awardId);
  const third = session(storage, db.post);
  third.result();
  assert.equal(third.sent.length, 0);
  third.start();
  for(let i=0;i<6;i++) third.answer();
  await settle();
  assert.equal(third.sent.length,1);
  assert.equal(third.sent[0].playerId,completed.playerId);
  assert.notEqual(third.sent[0].roundId,completed.roundId);
  assert.equal(db.rows("player_counts")[0].completions,2);
  assert.equal(distribution(db.rows("ending_counts")).total,2);
});

test("a lost response, offline retry and reload reuse the same identifiers", async () => {
  const db = database(), storage = new Map();
  const first = session(storage, async data => {await db.post(data);throw Error("lost ack")});
  first.start();
  for(let i=0;i<6;i++) first.answer();
  await settle();
  const second = session(storage,()=>Promise.reject(Error("offline")));
  await settle();
  second.online();
  await settle();
  const third = session(storage,db.post);
  await settle();
  assert.deepEqual(second.sent, [first.sent[0],first.sent[0]]);
  assert.deepEqual(third.sent,first.sent);
  assert.equal(db.rows("player_counts")[0].completions,1);
  assert.equal(distribution(db.rows("ending_counts")).total,1);
  assert.deepEqual(session(storage,db.post).sent,[]);
});
