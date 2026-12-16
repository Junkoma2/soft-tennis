// スマホ操作の案内文（README・開始画面の操作ガイド・チュートリアル）が
// input.js の現行入力方式（コート上スワイプ／サーブはトス後スワイプ→指を離して打つ）と
// 食い違っていないことを確認する。入力処理自体は読むだけで変更しない。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(path.join(root, f), "utf8");

const input = read("input.js");
const readme = read("README.md");
const html = read("index.html");
const tutorial = read("tutorial.js");

// スマホ案内の範囲だけ取り出す
const readmeMobile = readme.split("### スマホアプリ（横画面）")[1].split("\n## ")[0];
const guideBody = html.split("<summary>操作ガイド</summary>")[1].split("</details>")[0];
const guideMobile = guideBody.split("\n").filter((l) => l.includes("スマホ")).join("\n");
const tutorialText = tutorial.split("const STEPS")[1].split("];")[0];

const OLD_PHRASES = [
  "スティックで狙",
  "スティックでカーソル",
  "スティックで移動",
  "「打つ」ボタンをタップ",
  "トス / 打つ」ボタン",
  "もう一度タップ",
  "二度目のタップ",
  "もう一度クリック（タップ）",
  "クリック（タップ）",
];

test("入力処理はスワイプ打球と、サーブのトス後スワイプ→指を離して打つ方式のまま", () => {
  assert.match(input, /コート上のスワイプで狙い/);
  assert.match(input, /指を離した瞬間にサーブを打つ/);
  assert.match(input, /endServeSwipe[\s\S]*playerServeAction\(0\)/);
  assert.match(input, /swipePowerFromMotion/);
});

test("READMEのスマホ説明はスワイプの向き・速さと、サーブの離して打つ操作を説明している", () => {
  for (const w of ["スワイプ", "向き", "速さ", "威力", "指を離した瞬間", "タップしてトス"]) {
    assert.ok(readmeMobile.includes(w), "READMEスマホ節に「" + w + "」がない");
  }
});

test("開始画面の操作ガイドはPCとスマホを分け、スマホはスワイプ打球とサーブ操作を説明する", () => {
  assert.ok(guideBody.includes("PC・"));
  for (const w of ["スワイプ", "速さ", "威力", "指を離した瞬間", "トス"]) {
    assert.ok(guideMobile.includes(w), "操作ガイドのスマホ説明に「" + w + "」がない");
  }
});

test("チュートリアルはスマホのスワイプ打球と、サーブのトス後スワイプ→離して打つを案内する", () => {
  for (const w of ["スマホ", "スワイプ", "指を離した瞬間", "速さ"]) {
    assert.ok(tutorialText.includes(w), "チュートリアルに「" + w + "」がない");
  }
});

test("案内文に現行実装と異なる古い説明が残っていない", () => {
  const targets = { README: readme, 操作ガイド: guideBody, チュートリアル: tutorialText };
  for (const [name, text] of Object.entries(targets)) {
    for (const p of OLD_PHRASES) {
      assert.ok(!text.includes(p), name + "に古い説明「" + p + "」が残っている");
    }
  }
});
