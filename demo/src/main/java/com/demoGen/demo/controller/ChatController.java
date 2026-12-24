
package com.demoGen.demo.controller;

import com.demoGen.demo.service.ChatService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public Map<String, String> chat(
            @RequestBody Map<String, String> request) {

        String question = request.get("question");
        String answer = chatService.askAI(question);

        return Map.of(
                "question", question,
                "answer", answer
        );
    }
}
