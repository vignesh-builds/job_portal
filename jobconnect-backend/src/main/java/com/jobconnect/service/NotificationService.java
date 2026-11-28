package com.jobconnect.service;

import com.jobconnect.dto.response.NotificationResponse;
import com.jobconnect.dto.response.PagedResponse;
import com.jobconnect.entity.Notification;
import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.NotificationType;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.exception.UnauthorizedActionException;
import com.jobconnect.mapper.NotificationMapper;
import com.jobconnect.repository.NotificationRepository;
import com.jobconnect.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;
    private final SecurityUtils securityUtils;

    @Transactional
    public void createNotification(User recipient, String title, String message, NotificationType type, Long referenceId) {
        Notification notification = Notification.builder()
            .user(recipient)
            .title(title)
            .message(message)
            .type(type)
            .referenceId(referenceId)
            .isRead(false)
            .build();
        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public PagedResponse<NotificationResponse> getMyNotifications(int page, int size) {
        Long userId = securityUtils.getCurrentUserId();
        Page<NotificationResponse> mapped = notificationRepository
            .findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size))
            .map(notificationMapper::toNotificationResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        return notificationRepository.countByUserIdAndIsReadFalse(securityUtils.getCurrentUserId());
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId) {
        Long userId = securityUtils.getCurrentUserId();
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new UnauthorizedActionException("You cannot modify another user's notification");
        }

        notification.setIsRead(true);
        return notificationMapper.toNotificationResponse(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllAsRead() {
        notificationRepository.markAllAsReadByUserId(securityUtils.getCurrentUserId());
    }
}
