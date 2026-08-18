package com.example.guild;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api/heroes")
@CrossOrigin(origins = "http://localhost:5173") // Vite dev server
public class HeroController {

    // Mutable so POST can add heroes. Still just an in-memory demo list.
    private final List<Hero> heroes = new ArrayList<>(List.of(
            new Hero(1, "Aldric", "Knight", 42, "⚔️",
                    "A disciplined knight of the northern kingdom, sworn to hold the line.",
                    "Shield Wall"),
            new Hero(2, "Elowen", "Ranger", 35, "🏹",
                    "A keen-eyed ranger who guides her arrows with the whisper of the wind.",
                    "Hawk's Sight"),
            new Hero(3, "Mirabel", "Mage", 55, "🔮",
                    "A reclusive mage versed in the old tongues of starlight.",
                    "Arcane Nova"),
            new Hero(4, "Thorgar", "Berserker", 61, "🪓",
                    "A roaring berserker whose fury grows with every wound he takes.",
                    "Blood Rage"),
            new Hero(5, "Sylra", "Cleric", 30, "✨",
                    "A gentle cleric whose prayers mend flesh and spirit alike.",
                    "Blessing of Dawn"),
            new Hero(6, "Nyx", "Rogue", 38, "🗡️",
                    "A shadow-touched rogue who is never seen twice in the same place.",
                    "Shadow Step"),
            new Hero(7, "Bramble", "Druid", 33, "🌿",
                    "A moss-bearded druid who speaks with roots and rivers.",
                    "Entangle"),
            new Hero(8, "Kaelith", "Paladin", 47, "🛡️",
                    "An oathbound paladin, a bulwark against the coming dark.",
                    "Divine Judgment")));

    @GetMapping
    public List<Hero> getHeroes() {
        return heroes;
    }

    // ── SSE: browsers subscribe here; we push "heroes-changed" on mutations ──
    // CopyOnWriteArrayList: safe to iterate while requests add/remove on other threads.
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    @GetMapping("/stream")
    public SseEmitter streamHeroes() {
        // 0L = no timeout — the connection stays open until the browser closes it.
        SseEmitter emitter = new SseEmitter(0L);
        emitters.add(emitter);

        // However the connection ends, stop tracking it.
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError(e -> emitters.remove(emitter));

        // Opening event so the browser's onopen fires immediately.
        try {
            emitter.send(SseEmitter.event().name("connected").data("ok"));
        } catch (IOException e) {
            emitters.remove(emitter);
        }
        return emitter;
    }

    // Tell every subscribed browser that the roster changed — they will refetch.
    private void broadcastHeroesChanged() {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name("heroes-changed").data("updated"));
            } catch (Exception e) {
                // Dead connection (tab closed, network drop…) — drop it.
                emitters.remove(emitter);
            }
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Hero createHero(@RequestBody NewHeroRequest request) {
        long nextId = heroes.stream().mapToLong(Hero::id).max().orElse(0) + 1;
        Hero created = new Hero(nextId, request.name(), request.heroClass(),
                request.power(), request.emoji(), request.description(),
                request.specialAbility());
        heroes.add(created);
        broadcastHeroesChanged();
        return created;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Hero> updateHero(
            @PathVariable long id,
            @RequestBody NewHeroRequest request) {
        for (int index = 0; index < heroes.size(); index++) {
            if (heroes.get(index).id() == id) {
                Hero updated = new Hero(id, request.name(), request.heroClass(),
                        request.power(), request.emoji(), request.description(),
                        request.specialAbility());
                heroes.set(index, updated);
                broadcastHeroesChanged();
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHero(@PathVariable long id) {
        boolean removed = heroes.removeIf(hero -> hero.id() == id);
        if (!removed) {
            return ResponseEntity.notFound().build(); // 404 — no such hero
        }
        broadcastHeroesChanged();
        return ResponseEntity.noContent().build(); // 204 — deleted, empty body
    }
}
