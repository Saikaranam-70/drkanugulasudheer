package com.drsudheer.clinic.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.VideoCall
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.drsudheer.clinic.data.AppointmentRecord
import com.drsudheer.clinic.ui.AppUiState
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SecondaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite

@Composable
fun VisitsScreen(
    uiState: AppUiState,
    onRefresh: () -> Unit,
    onCancel: (String) -> Unit,
    onBookNew: () -> Unit,
    onJoinVideo: (AppointmentRecord) -> Unit,
) {
    val c = ClinicTheme.colors
    var filter by remember { mutableStateOf("Upcoming") }
    var confirmCancelRef by remember { mutableStateOf<String?>(null) }

    val filtered = remember(uiState.appointments, filter) {
        when (filter) {
            "Upcoming" -> uiState.appointments.filter { it.status == "pending" || it.status == "confirmed" }
            "Past" -> uiState.appointments.filter { it.status == "completed" || it.status == "cancelled" || it.status == "rejected" }
            else -> uiState.appointments
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas),
        contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Text("APPOINTMENT HISTORY", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                    Text("My Visits", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
                }
                Surface(
                    shape = CircleShape,
                    color = c.surface,
                    border = BorderStroke(1.dp, c.hairline),
                ) {
                    IconButton(onClick = onRefresh) {
                        Icon(Icons.Rounded.Refresh, contentDescription = "Refresh", tint = c.textPrimary)
                    }
                }
            }
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Upcoming", "Past", "All").forEach { tab ->
                    val selected = filter == tab
                    FilterChip(
                        selected = selected,
                        onClick = { filter = tab },
                        label = {
                            Text(
                                text = tab,
                                color = if (selected) SurfaceWhite else c.textPrimary,
                                fontWeight = FontWeight.SemiBold,
                            )
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = c.primary,
                            containerColor = c.surface,
                        ),
                    )
                }
            }
        }

        if (filtered.isEmpty()) {
            item {
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.hairline),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(28.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(56.dp)
                                .background(c.mintSoft, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Rounded.CalendarMonth, contentDescription = null, tint = c.secondary, modifier = Modifier.size(28.dp))
                        }
                        Text("No visits in this view", style = MaterialTheme.typography.titleMedium, color = c.textPrimary)
                        Text(
                            text = "Book an in-person clinic slot or an online video consultation anytime.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = c.textMuted,
                        )
                        PrimaryClinicButton(onClick = onBookNew, height = 46.dp) {
                            Text("Book Appointment", color = SurfaceWhite, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        } else {
            items(filtered, key = { it.bookingRef }) { appt ->
                VisitCard(
                    appt = appt,
                    onCancel = { confirmCancelRef = appt.bookingRef },
                    onJoinVideo = { onJoinVideo(appt) },
                )
            }
        }
    }

    confirmCancelRef?.let { ref ->
        AlertDialog(
            onDismissRequest = { confirmCancelRef = null },
            containerColor = c.surface,
            title = { Text("Cancel Appointment?", color = c.textPrimary) },
            text = { Text("Are you sure you want to cancel booking $ref? This slot will be released.", color = c.textMuted) },
            confirmButton = {
                Button(
                    onClick = {
                        confirmCancelRef = null
                        onCancel(ref)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = c.danger, contentColor = SurfaceWhite),
                ) {
                    Text("Cancel Booking", color = SurfaceWhite)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmCancelRef = null }) {
                    Text("Keep Slot", color = c.textPrimary)
                }
            },
        )
    }
}

@Composable
private fun VisitCard(
    appt: AppointmentRecord,
    onCancel: () -> Unit,
    onJoinVideo: () -> Unit,
) {
    val c = ClinicTheme.colors
    val statusColor = when (appt.status) {
        "confirmed" -> c.success
        "pending" -> c.warning
        "cancelled", "rejected" -> c.danger
        else -> c.textMuted
    }
    val isOnline = appt.consultationType == "online_video"
    val canJoinVideo = isOnline &&
        appt.status == "confirmed" &&
        !appt.videoRoomCode.isNullOrBlank() &&
        !appt.videoPatientToken.isNullOrBlank()

    Surface(
        shape = RoundedCornerShape(22.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.hairline),
        shadowElevation = 2.dp,
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(appt.bookingRef, fontWeight = FontWeight.Bold, color = c.secondary, fontSize = 13.sp)
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (appt.paymentStatus == "paid" && appt.paymentAmountInr > 0) {
                        val paidColor = Color(0xFF15803D)
                        Surface(shape = RoundedCornerShape(50), color = paidColor.copy(alpha = 0.14f)) {
                            Text(
                                text = "PAID ₹${appt.paymentAmountInr}",
                                color = paidColor,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                    } else if (appt.paymentStatus == "refunded") {
                        val refundColor = Color(0xFF0369A1)
                        Surface(shape = RoundedCornerShape(50), color = refundColor.copy(alpha = 0.14f)) {
                            Text(
                                text = "REFUNDED",
                                color = refundColor,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                    }
                    Surface(shape = RoundedCornerShape(50), color = statusColor.copy(alpha = 0.14f)) {
                        Text(
                            text = if (appt.status == "confirmed") "BOOKED" else appt.status.uppercase(),
                            color = statusColor,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        )
                    }
                }
            }

            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(
                    imageVector = if (isOnline) Icons.Rounded.VideoCall else Icons.Rounded.LocationOn,
                    contentDescription = null,
                    tint = c.secondary,
                    modifier = Modifier.size(18.dp),
                )
                Text(
                    text = if (isOnline) "Online Video Consultation" else "In-Person Clinic Visit",
                    style = MaterialTheme.typography.titleMedium,
                    color = c.textPrimary,
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(Icons.Rounded.CalendarMonth, contentDescription = null, tint = c.textMuted, modifier = Modifier.size(14.dp))
                    Text(appt.appointmentDate, style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(Icons.Rounded.Schedule, contentDescription = null, tint = c.textMuted, modifier = Modifier.size(14.dp))
                    Text(appt.timeSlot, style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
                }
            }

            if (appt.reason.isNotBlank()) {
                Text(appt.reason, style = MaterialTheme.typography.bodyMedium, color = c.textPrimary.copy(alpha = 0.85f))
            }

            if (canJoinVideo || appt.status == "pending" || appt.status == "confirmed") {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    if (canJoinVideo) {
                        PrimaryClinicButton(
                            onClick = onJoinVideo,
                            height = 44.dp,
                            modifier = Modifier.weight(1f),
                        ) {
                            Icon(Icons.Rounded.VideoCall, contentDescription = null, tint = c.mintAccent, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Join In-App Video", color = SurfaceWhite, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                    if (appt.status == "pending" || appt.status == "confirmed") {
                        SecondaryClinicButton(
                            onClick = onCancel,
                            height = 44.dp,
                            borderColor = c.danger.copy(alpha = 0.4f),
                            contentColor = c.danger,
                            modifier = if (canJoinVideo) Modifier else Modifier.fillMaxWidth(),
                        ) {
                            Text("Cancel", color = c.danger, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }
    }
}
