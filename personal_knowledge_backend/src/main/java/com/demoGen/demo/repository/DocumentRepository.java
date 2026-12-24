package com.demoGen.demo.repository;

import com.demoGen.demo.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    Optional<Document> findByDocumentHash(String documentHash);

    boolean existsByDocumentHash(String documentHash);

    List<Document> findByStatus(String status);

    List<Document> findByStatusAndUploadedAtBefore(
            String status,
            LocalDateTime cutoff
    );
}