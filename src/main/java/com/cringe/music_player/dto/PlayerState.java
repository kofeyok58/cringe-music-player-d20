package com.cringe.music_player.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PlayerState {
    private String fileName;
    private boolean playing;
    private int volume; // 0-100
    private String statusMessage;

    public PlayerState() {}

    public PlayerState(String fileName, boolean playing, int volume, String statusMessage) {
        this.fileName = fileName;
        this.playing = playing;
        this.volume = volume;
        this.statusMessage = statusMessage;
    }
}
