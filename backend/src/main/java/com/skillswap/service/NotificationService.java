package com.skillswap.service;

import com.skillswap.dto.response.NotificationDto;
import com.skillswap.entity.NotificationType;

import java.util.List;

public interface NotificationService {

    List<NotificationDto> getUserNotifications(String userEmail);

    void markAsRead(String userEmail, Long notificationId);

    void markAllAsRead(String userEmail);

    void createNotification(Long userId, String title, String message, NotificationType type, Long referenceId);
}
