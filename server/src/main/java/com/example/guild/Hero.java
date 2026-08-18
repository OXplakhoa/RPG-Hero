package com.example.guild;

import com.fasterxml.jackson.annotation.JsonProperty;

// "class" is a reserved word in Java, so the component is named heroClass
// and @JsonProperty renames it back to "class" in the JSON output.
public record Hero(
        long id,
        String name,
        @JsonProperty("class") String heroClass,
        int power,
        String emoji,
        String description,
        String specialAbility) {
}
