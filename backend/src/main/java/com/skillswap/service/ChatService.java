package com.skillswap.service;

import com.skillswap.dto.request.SendMessageRequestDto;
import com.skillswap.dto.response.ChatDto;
import com.skillswap.dto.response.MessageDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ChatService {

    List<ChatDto> getUserChats(String userEmail);

    Page<MessageDto> getChatMessages(String userEmail, Long chatId, Pageable pageable);

    MessageDto sendMessage(String senderEmail, Long chatId, SendMessageRequestDto request);
}
