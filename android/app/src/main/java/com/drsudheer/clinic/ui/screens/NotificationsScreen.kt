package com.drsudheer.clinic.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Alarm
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.DoneAll
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.NotificationsNone
import androidx.compose.material.icons.rounded.NotificationsOff
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.VideoCall
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.drsudheer.clinic.data.PatientNotification
import com.drsudheer.clinic.ui.AppUiState
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

@Composable
fun NotificationsDialog(
    uiState: AppUiState,
    onDismiss: () -> Unit,
    onRefresh: () -> Unit,
    onMarkRead: (Int) -> Unit,
    onMarkAllRead: () -> Unit,
    onRequestOsPermission: () -> Unit,
    onNavigateTab: (Int) -> Unit,
) {
    val c = ClinicTheme.colors
    var filter by remember { mutableStateOf("All") }

    val filtered = remember(uiState.notifications, filter) {
        when (filter) {
            "Unread" -> uiState.notifications.filter { !it.isRead }
            "Visits" -> uiState.notifications.filter { it.category == "booking" || it.category == "status_update" }
            "Video" -> uiState.notifications.filter { it.category == "video_room" }
            "Reminders" -> uiState.notifications.filter { it.category == "reminder" }
            else -> uiState.notifications
        }
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(c.canvas)
                .statusBarsPadding()
                .navigationBarsPadding(),
        ) {
            // Top Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Surface(
                        shape = CircleShape,
                        color = c.surface,
                        border = BorderStroke(1.dp, c.hairline),
                    ) {
                        IconButton(onClick = onDismiss) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                                contentDescription = "Back",
                                tint = c.textPrimary,
                            )
                        }
                    }
                    Column {
                        Text(
                            text = "Notifications",
                            style = MaterialTheme.typography.titleLarge,
                            color = c.textPrimary,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            text = if (uiState.unreadNotificationCount > 0) {
                                "${uiState.unreadNotificationCount} unread update${if (uiState.unreadNotificationCount > 1) "s" else ""}"
                            } else {
                                "All alerts read"
                            },
                            fontSize = 12.sp,
                            color = c.secondary,
                        )
                    }
                }

                if (uiState.unreadNotificationCount > 0) {
                    TextButton(onClick = onMarkAllRead) {
                        Icon(
                            imageVector = Icons.Rounded.DoneAll,
                            contentDescription = null,
                            tint = c.secondary,
                            modifier = Modifier.size(16.dp),
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = "Mark all read",
                            color = c.secondary,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp,
                        )
                    }
                } else {
                    TextButton(onClick = onRefresh) {
                        Text(
                            text = "Refresh",
                            color = c.secondary,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp,
                        )
                    }
                }
            }

            // Filter Pills
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 20.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf("All", "Unread", "Visits", "Video", "Reminders").forEach { tab ->
                    val selected = filter == tab
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (selected) c.primary else c.surface,
                        border = BorderStroke(1.dp, if (selected) c.primary else c.hairline),
                        modifier = Modifier.clickable { filter = tab },
                    ) {
                        Text(
                            text = tab,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = if (selected) SurfaceWhite else c.textPrimary,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                        )
                    }
                }
            }

            Spacer(Modifier.height(6.dp))

            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (!uiState.hasOsNotificationPermission) {
                    item {
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = c.mintSoft,
                            border = BorderStroke(1.dp, c.secondary.copy(alpha = 0.35f)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.NotificationsOff,
                                        contentDescription = null,
                                        tint = c.secondary,
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "Device Notifications Paused",
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 14.sp,
                                            color = c.textPrimary,
                                        )
                                        Text(
                                            text = "Allow notification permission so appointment confirmations, visit reminders, and video room alerts appear even when the app is closed.",
                                            fontSize = 12.sp,
                                            color = c.textMuted,
                                        )
                                    }
                                }
                                PrimaryClinicButton(
                                    onClick = onRequestOsPermission,
                                    height = 42.dp,
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Text(
                                        text = "Enable Android Notifications",
                                        color = SurfaceWhite,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 13.sp,
                                    )
                                }
                            }
                        }
                    }
                }

                if (filtered.isEmpty()) {
                    item {
                        Surface(
                            shape = RoundedCornerShape(22.dp),
                            color = c.surface,
                            border = BorderStroke(1.dp, c.hairline),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 18.dp),
                        ) {
                            Column(
                                modifier = Modifier.padding(28.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(56.dp)
                                        .clip(CircleShape)
                                        .background(c.mintSoft),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.NotificationsNone,
                                        contentDescription = null,
                                        tint = c.secondary,
                                        modifier = Modifier.size(28.dp),
                                    )
                                }
                                Text(
                                    text = "You're All Caught Up",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = c.textPrimary,
                                    fontWeight = FontWeight.Bold,
                                )
                                Text(
                                    text = "Booking confirmations, clinic schedule updates, reminders, and video room alerts will show here.",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = c.textMuted,
                                )
                            }
                        }
                    }
                } else {
                    items(filtered, key = { "${it.isLocal}_${it.id}" }) { item ->
                        NotificationItemCard(
                            item = item,
                            onClick = {
                                if (!item.isRead) onMarkRead(item.id)
                                val targetTab = when (item.actionTab) {
                                    "visits" -> 2
                                    "book" -> 1
                                    "health" -> 3
                                    else -> 0
                                }
                                onNavigateTab(targetTab)
                                onDismiss()
                            },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun NotificationItemCard(
    item: PatientNotification,
    onClick: () -> Unit,
) {
    val c = ClinicTheme.colors
    val iconSpec = when (item.category) {
        "video_room" -> Triple(Icons.Rounded.VideoCall, Color(0xFF0D9488), Color(0xFF0D9488).copy(alpha = 0.14f))
        "reminder" -> Triple(Icons.Rounded.Alarm, Color(0xFFD97706), Color(0xFFD97706).copy(alpha = 0.14f))
        "general" -> Triple(Icons.Rounded.Verified, c.secondary, c.mintSoft)
        else -> Triple(Icons.Rounded.CalendarMonth, c.secondary, c.mintSoft)
    }

    Surface(
        shape = RoundedCornerShape(20.dp),
        color = if (!item.isRead) c.surface else c.surface.copy(alpha = 0.85f),
        border = BorderStroke(
            width = if (!item.isRead) 1.3.dp else 1.dp,
            color = if (!item.isRead) c.secondary.copy(alpha = 0.45f) else c.hairline,
        ),
        shadowElevation = if (!item.isRead) 2.dp else 0.dp,
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.Top,
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(iconSpec.third),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = iconSpec.first,
                    contentDescription = null,
                    tint = iconSpec.second,
                    modifier = Modifier.size(20.dp),
                )
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = item.title,
                        fontWeight = if (!item.isRead) FontWeight.Bold else FontWeight.SemiBold,
                        fontSize = 14.sp,
                        color = c.textPrimary,
                        modifier = Modifier.weight(1f),
                    )
                    if (!item.isRead) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(Color(0xFF0D9488)),
                        )
                    }
                }

                Text(
                    text = item.body,
                    fontSize = 13.sp,
                    color = c.textMuted,
                    lineHeight = 18.sp,
                )

                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (item.bookingRef.isNotBlank()) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = c.elevated,
                            border = BorderStroke(1.dp, c.hairline),
                        ) {
                            Text(
                                text = item.bookingRef,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = c.secondary,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                            )
                        }
                    }
                    Text(
                        text = formatRelativeTime(item.createdAt),
                        fontSize = 11.sp,
                        color = c.textMuted,
                    )
                }
            }
        }
    }
}

private fun formatRelativeTime(iso: String): String {
    if (iso.isBlank()) return ""
    return runCatching {
        val instant = Instant.parse(iso)
        val diff = Duration.between(instant, Instant.now())
        val mins = diff.toMinutes()
        when {
            mins < 1 -> "Just now"
            mins < 60 -> "${mins}m ago"
            diff.toHours() < 24 -> "${diff.toHours()}h ago"
            diff.toDays() < 7 -> "${diff.toDays()}d ago"
            else -> DateTimeFormatter.ofPattern("dd MMM")
                .withZone(ZoneId.of("Asia/Kolkata"))
                .format(instant)
        }
    }.getOrDefault("")
}
