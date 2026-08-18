package com.example.guild;

import com.fasterxml.jackson.annotation.JsonProperty;

// What the client sends when creating a hero.
// No id here — the server assigns it, the client never does.
public record NewHeroRequest(
        String name,
        @JsonProperty("class") String heroClass,
        int power,
        String emoji,
        String description,
        String specialAbility) {
}
