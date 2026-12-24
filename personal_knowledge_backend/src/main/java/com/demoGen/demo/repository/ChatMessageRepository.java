
package com.demoGen.demo.repository;

import com.demoGen.demo.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository
        extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findTop10ByConversationIdOrderByCreatedAtDesc(
            String conversationId);
}
