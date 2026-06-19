package com.example.karma.util;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/util")
public class UtilController {

    @GetMapping("/server-time")
    public ResponseEntity<Map<String, String>> getServerTime() {
        LocalDateTime now = LocalDateTime.now();
        return ResponseEntity.ok(Map.of(
            "serverTime", now.toString(),
            "serverDate", now.toLocalDate().toString()
        ));
    }
}
