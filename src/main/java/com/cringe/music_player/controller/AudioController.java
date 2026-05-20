package com.cringe.music_player.controller;

import com.cringe.music_player.dto.PlayerState;
import com.cringe.music_player.service.AudioPlayerService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/audio")
@CrossOrigin(origins = "*")
public class AudioController {

    private final AudioPlayerService playerService;

    public AudioController(AudioPlayerService playerService) {
        this.playerService = playerService;
    }

    @GetMapping("/")
    public String index() {
        return "forward:/index.html";
    }

    @PostMapping("/upload")
    public ResponseEntity<PlayerState> uploadAudio(@RequestParam("file") MultipartFile file) {
        try {
            playerService.uploadAudio(file);
            return ResponseEntity.ok(playerService.getState());
        } catch (IOException e) {
            PlayerState errorState = new PlayerState();
            errorState.setStatusMessage("Ошибка загрузки: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorState);
        }
    }

    @PostMapping("/play")
    public ResponseEntity<PlayerState> play() {
        playerService.play();
        return ResponseEntity.ok(playerService.getState());
    }

    @PostMapping("/stop")
    public ResponseEntity<PlayerState> stop() {
        playerService.stop();
        return ResponseEntity.ok(playerService.getState());
    }

    @PostMapping("/volume")
    public ResponseEntity<PlayerState> changeVolume(@RequestParam(required = false, defaultValue = "louder") String coinSide) {
        PlayerState newState = playerService.changeVolumeWithDice(coinSide);
        return ResponseEntity.ok(newState);
    }


    @GetMapping("/state")
    public ResponseEntity<PlayerState> getState() {
        return ResponseEntity.ok(playerService.getState());
    }

    @GetMapping("/stream")
    public ResponseEntity<byte[]> streamAudio() {
        byte[] audioData = playerService.getAudioData();
        if (audioData == null) {
            return ResponseEntity.notFound().build();
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("audio/mpeg"));
        headers.setContentLength(audioData.length);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + playerService.getCurrentFileName() + "\"");

        return new ResponseEntity<>(audioData, headers, HttpStatus.OK);
    }
}
