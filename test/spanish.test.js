import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { esTitle } from "../src/tmdb.js";
import { rowNameEs } from "../src/catalog.js";
import { rememberArt, cachedArt, resetArtCache } from "../src/artCache.js";

test("tema: acento celeste y texto oscuro sobre él", () => {
  const th = JSON.parse(readFileSync(new URL("../kino-plugin.json", import.meta.url), "utf8")).theme;
  assert.equal(th.accent, "#38BDF8");
  assert.equal(th.onAccent, "#04263A");
});

test("filas del portal en inglés pasan a español; lo desconocido queda", () => {
  assert.equal(rowNameEs("All"), "Todo");
  assert.equal(rowNameEs("Body Horror"), "Terror corporal");
  assert.equal(rowNameEs("Deep Sea Survival"), "Supervivencia en el mar");
  assert.equal(rowNameEs("Horror"), "Terror");
  assert.equal(rowNameEs("Telenovelas"), "Telenovelas");
  assert.equal(rowNameEs("Algo Raro"), "Algo Raro");
});

test("esTitle: TMDB en español solo si el portal parece inglés o no es latino", () => {
  assert.equal(esTitle("The Unholy Trinity", "La Santísima Trinidad"), "La Santísima Trinidad");
  assert.equal(esTitle("Battle of the Bulbs", "Batalla de las bombillas"), "Batalla de las bombillas");
  assert.equal(esTitle("天空之城", "El castillo en el cielo"), "El castillo en el cielo");
  assert.equal(esTitle("El Padrino", "The Godfather"), "El Padrino"); // el del portal ya es español
  assert.equal(esTitle("Joker", "Joker"), "Joker");
  assert.equal(esTitle("The Thing", ""), "The Thing");
});

test("artCache guarda el título", () => {
  resetArtCache();
  rememberArt("X1", { poster: "https://image.tmdb.org/t/p/w342/a.jpg", backdrop: "", title: "Hola" });
  assert.equal(cachedArt("X1").title, "Hola");
});
