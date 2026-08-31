package com.skillswap.service.impl;

import com.skillswap.dto.request.CreateSwapRequestDto;
import com.skillswap.dto.response.SwapRequestDto;
import com.skillswap.entity.Chat;
import com.skillswap.entity.Skill;
import com.skillswap.entity.SwapRequest;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.exception.BadRequestException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.ChatRepository;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.SwapRequestRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.service.SwapRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SwapRequestServiceImpl implements SwapRequestService {

    private final SwapRequestRepository swapRequestRepository;
    private final ChatRepository chatRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;


    @Override
    @Transactional
    public SwapRequestDto createSwapRequest(String requesterEmail, CreateSwapRequestDto request) {
        User requester = userRepository.findByEmail(requesterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", requesterEmail));

        if (requester.getId().equals(request.getReceiverId())) {
            throw new BadRequestException("You cannot send a skill swap request to yourself.");
        }

        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getReceiverId()));

        if (swapRequestRepository.existsByRequesterIdAndReceiverIdAndStatus(requester.getId(), receiver.getId(), SwapStatus.PENDING)) {
            throw new BadRequestException("You already have an active pending swap request with this user.");
        }

        Skill offeredSkill = skillRepository.findById(request.getOfferedSkillId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", request.getOfferedSkillId()));

        Skill requestedSkill = skillRepository.findById(request.getRequestedSkillId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", request.getRequestedSkillId()));

        SwapRequest swapRequest = SwapRequest.builder()
                .requester(requester)
                .receiver(receiver)
                .offeredSkill(offeredSkill)
                .requestedSkill(requestedSkill)
                .message(request.getMessage())
                .status(SwapStatus.PENDING)
                .build();

        SwapRequest saved = swapRequestRepository.save(swapRequest);
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SwapRequestDto> getIncomingRequests(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        return swapRequestRepository.findByReceiverIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(this::mapToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SwapRequestDto> getOutgoingRequests(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        return swapRequestRepository.findByRequesterIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(this::mapToDto);
    }

    @Override
    @Transactional
    public SwapRequestDto acceptRequest(String userEmail, Long requestId) {
        SwapRequest swapRequest = getValidSwapRequestForReceiver(userEmail, requestId);

        if (swapRequest.getStatus() != SwapStatus.PENDING) {
            throw new BadRequestException("Only PENDING requests can be accepted. Current status: " + swapRequest.getStatus());
        }

        swapRequest.setStatus(SwapStatus.ACCEPTED);
        SwapRequest updated = swapRequestRepository.save(swapRequest);

        // Auto-initialize Chat Session between Requester and Receiver if not existing
        if (chatRepository.findBySwapRequestId(updated.getId()).isEmpty()) {
            Chat chat = Chat.builder()
                    .userOne(updated.getRequester())
                    .userTwo(updated.getReceiver())
                    .swapRequest(updated)
                    .build();
            chatRepository.save(chat);
        }

        return mapToDto(updated);

    }

    @Override
    @Transactional
    public SwapRequestDto rejectRequest(String userEmail, Long requestId) {
        SwapRequest swapRequest = getValidSwapRequestForReceiver(userEmail, requestId);

        if (swapRequest.getStatus() != SwapStatus.PENDING) {
            throw new BadRequestException("Only PENDING requests can be rejected.");
        }

        swapRequest.setStatus(SwapStatus.REJECTED);
        SwapRequest updated = swapRequestRepository.save(swapRequest);

        return mapToDto(updated);
    }

    @Override
    @Transactional
    public SwapRequestDto cancelRequest(String userEmail, Long requestId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        SwapRequest swapRequest = swapRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("SwapRequest", "id", requestId));

        if (!swapRequest.getRequester().getId().equals(user.getId())) {
            throw new BadRequestException("Only the requester can cancel a sent swap request.");
        }

        if (swapRequest.getStatus() != SwapStatus.PENDING) {
            throw new BadRequestException("Only PENDING requests can be cancelled.");
        }

        swapRequest.setStatus(SwapStatus.CANCELLED);
        SwapRequest updated = swapRequestRepository.save(swapRequest);

        return mapToDto(updated);
    }

    @Override
    @Transactional
    public SwapRequestDto completeRequest(String userEmail, Long requestId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        SwapRequest swapRequest = swapRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("SwapRequest", "id", requestId));

        if (!swapRequest.getRequester().getId().equals(user.getId()) && !swapRequest.getReceiver().getId().equals(user.getId())) {
            throw new BadRequestException("You are not a participant in this skill swap.");
        }

        if (swapRequest.getStatus() != SwapStatus.ACCEPTED) {
            throw new BadRequestException("Only ACCEPTED skill swaps can be marked as COMPLETED.");
        }

        swapRequest.setStatus(SwapStatus.COMPLETED);
        SwapRequest updated = swapRequestRepository.save(swapRequest);

        return mapToDto(updated);
    }

    private SwapRequest getValidSwapRequestForReceiver(String userEmail, Long requestId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        SwapRequest swapRequest = swapRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("SwapRequest", "id", requestId));

        if (!swapRequest.getReceiver().getId().equals(user.getId())) {
            throw new BadRequestException("Only the recipient of the request can perform this action.");
        }

        return swapRequest;
    }

    private SwapRequestDto mapToDto(SwapRequest sr) {
        return SwapRequestDto.builder()
                .id(sr.getId())
                .requesterId(sr.getRequester().getId())
                .requesterName(sr.getRequester().getFullName())
                .requesterEmail(sr.getRequester().getEmail())
                .requesterAvatarUrl(sr.getRequester().getProfilePictureUrl())
                .receiverId(sr.getReceiver().getId())
                .receiverName(sr.getReceiver().getFullName())
                .receiverEmail(sr.getReceiver().getEmail())
                .receiverAvatarUrl(sr.getReceiver().getProfilePictureUrl())
                .offeredSkillId(sr.getOfferedSkill().getId())
                .offeredSkillName(sr.getOfferedSkill().getName())
                .offeredCategoryName(sr.getOfferedSkill().getCategory().getName())
                .requestedSkillId(sr.getRequestedSkill().getId())
                .requestedSkillName(sr.getRequestedSkill().getName())
                .requestedCategoryName(sr.getRequestedSkill().getCategory().getName())
                .message(sr.getMessage())
                .status(sr.getStatus())
                .createdAt(sr.getCreatedAt())
                .updatedAt(sr.getUpdatedAt())
                .build();
    }
}
