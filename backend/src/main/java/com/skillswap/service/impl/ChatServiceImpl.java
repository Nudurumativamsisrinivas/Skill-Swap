package com.skillswap.service.impl;

import com.skillswap.dto.request.SendMessageRequestDto;
import com.skillswap.dto.response.ChatDto;
import com.skillswap.dto.response.MessageDto;
import com.skillswap.entity.Chat;
import com.skillswap.entity.Message;
import com.skillswap.entity.User;
import com.skillswap.exception.BadRequestException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.ChatRepository;
import com.skillswap.repository.MessageRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatRepository chatRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ChatDto> getUserChats(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        List<Chat> chats = chatRepository.findByUserOneIdOrUserTwoIdOrderByCreatedAtDesc(user.getId(), user.getId());

        return chats.stream()
                .map(chat -> mapToChatDto(chat, user.getId()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public Page<MessageDto> getChatMessages(String userEmail, Long chatId, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat", "id", chatId));

        validateUserInChat(user.getId(), chat);

        Page<Message> messages = messageRepository.findByChatIdOrderByCreatedAtAsc(chatId, pageable);

        // Mark incoming messages from partner as read
        messages.forEach(msg -> {
            if (!msg.getSender().getId().equals(user.getId()) && !Boolean.TRUE.equals(msg.getIsRead())) {
                msg.setIsRead(true);
                messageRepository.save(msg);
            }
        });

        return messages.map(this::mapToMessageDto);
    }

    @Override
    @Transactional
    public MessageDto sendMessage(String senderEmail, Long chatId, SendMessageRequestDto request) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", senderEmail));

        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat", "id", chatId));

        validateUserInChat(sender.getId(), chat);

        Message message = Message.builder()
                .chat(chat)
                .sender(sender)
                .content(request.getContent())
                .isRead(false)
                .build();

        Message saved = messageRepository.save(message);
        return mapToMessageDto(saved);
    }

    private void validateUserInChat(Long userId, Chat chat) {
        if (!chat.getUserOne().getId().equals(userId) && !chat.getUserTwo().getId().equals(userId)) {
            throw new BadRequestException("You are not a member of this chat conversation.");
        }
    }

    private ChatDto mapToChatDto(Chat chat, Long currentUserId) {
        User partner = chat.getUserOne().getId().equals(currentUserId) ? chat.getUserTwo() : chat.getUserOne();
        Optional<Message> lastMessageOpt = messageRepository.findFirstByChatIdOrderByCreatedAtDesc(chat.getId());
        long unreadCount = messageRepository.countByChatIdAndSenderIdNotAndIsReadFalse(chat.getId(), currentUserId);

        return ChatDto.builder()
                .id(chat.getId())
                .swapRequestId(chat.getSwapRequest().getId())
                .partnerId(partner.getId())
                .partnerName(partner.getFullName())
                .partnerEmail(partner.getEmail())
                .partnerAvatarUrl(partner.getProfilePictureUrl())
                .offeredSkillName(chat.getSwapRequest().getOfferedSkill().getName())
                .requestedSkillName(chat.getSwapRequest().getRequestedSkill().getName())
                .lastMessage(lastMessageOpt.map(Message::getContent).orElse("No messages yet"))
                .lastMessageTime(lastMessageOpt.map(Message::getCreatedAt).orElse(chat.getCreatedAt()))
                .unreadCount(unreadCount)
                .createdAt(chat.getCreatedAt())
                .build();
    }

    private MessageDto mapToMessageDto(Message message) {
        return MessageDto.builder()
                .id(message.getId())
                .chatId(message.getChat().getId())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFullName())
                .senderAvatarUrl(message.getSender().getProfilePictureUrl())
                .content(message.getContent())
                .isRead(message.getIsRead())
                .createdAt(message.getCreatedAt())
                .build();
    }
}
