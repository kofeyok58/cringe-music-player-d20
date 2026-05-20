package com.cringe.music_player.service;

import com.cringe.music_player.dto.PlayerState;
import lombok.Getter;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Random;

@Service
public class AudioPlayerService {
    @Getter
    private String currentFileName = null;
    private boolean playing = false;
    private int volume = 50;
    @Getter
    private byte[] audioData = null;

    private final Random random = new Random();
    private final Path uploadDir = Paths.get("/tmp/uploads");

    public AudioPlayerService() throws IOException {
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
    }

    public void uploadAudio(MultipartFile file) throws IOException {
        currentFileName = file.getOriginalFilename();
        audioData = file.getBytes();
        playing = false;

        Path filePath = uploadDir.resolve(currentFileName);
        Files.write(filePath, audioData);
    }

    public void play() {
        if (audioData != null && !playing) {
            playing = true;
        }
    }

    public void stop() {
        playing = false;
    }

    public PlayerState changeVolumeWithDice(String coinSide) {
        int roll = getRandomRoll();
        int newVolume = calculateVolumeFromRoll(roll, coinSide);
        this.volume = newVolume;

        String message = getMessageForRoll(roll, newVolume, coinSide);

        return new PlayerState(currentFileName, playing, newVolume, message);
    }

    private int getRandomRoll() {
        return random.nextInt(20) + 1; // 1-20
    }

    private int calculateVolumeFromRoll(int roll, String coinSide) {
        if ("louder".equals(coinSide)) {
            // Если монетка "громче" - увеличиваем громкость
            if (roll == 1) return 0;
            if (roll == 20) return 100;
            // текущая_громкость + (100 - текущая_громкость) * roll/20
            return Math.min(100, volume + (int)Math.round((100 - volume) * roll / 20.0));
        } else {
            // Если монетка "тише" - уменьшаем громкость
            if (roll == 1) return 100;
            if (roll == 20) return 0;
            // текущая_громкость - текущая_громкость * roll/20
            return Math.max(0, volume - (int)Math.round(volume * roll / 20.0));
        }
    }

    private String getMessageForRoll(int roll, int volume, String coinSide) {
        String direction = "louder".equals(coinSide) ? "ГРОМЧЕ" : "ТИШЕ";
        if (roll == 1) {
            if ("louder".equals(coinSide)) {
                return "💀 КРИТИЧЕСКИЙ ПРОВАЛ! Громкость 0% 💀";
            } else {
                return "✨ КРИТИЧЕСКАЯ УДАЧА! Громкость 100% ✨";
            }
        }
        if (roll == 20) {
            if ("louder".equals(coinSide)) {
                return "✨ КРИТИЧЕСКАЯ УДАЧА! Громкость 100% ✨";
            } else {
                return "💀 КРИТИЧЕСКИЙ ПРОВАЛ! Громкость 0% 💀";
            }
        }
        return String.format("🎲 %s, выброшено %d → громкость %d%%", direction, roll, volume);
    }


    public PlayerState getState() {
        String statusMsg = playing ? "▶ Воспроизводится" : "⏹ Остановлен";
        if (currentFileName == null) statusMsg = "Нет загруженного файла";

        return new PlayerState(
                currentFileName,
                playing,
                volume,
                statusMsg
        );
    }
}
