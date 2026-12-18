package com.drsudheer.clinic.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.MedicalServices
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.VideoCall
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.drsudheer.clinic.R
import com.drsudheer.clinic.data.AppointmentRecord
import com.drsudheer.clinic.data.ClinicRepository
import com.drsudheer.clinic.data.HealthArticle
import com.drsudheer.clinic.data.MedicalService
import com.drsudheer.clinic.ui.AppUiState
import com.drsudheer.clinic.ui.theme.BrandMonogram
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SecondaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    uiState: AppUiState,
    repository: ClinicRepository,
    onBookMode: (String) -> Unit,
    onOpenVisits: () -> Unit,
    onOpenHealthTab: () -> Unit,
    onOpenArticle: (HealthArticle) -> Unit,
    onJoinVideo: (AppointmentRecord) -> Unit,
    onOpenNotifications: () -> Unit,
) {
    val c = ClinicTheme.colors
    val context = LocalContext.current
    var selectedService by remember { mutableStateOf<MedicalService?>(null) }
    var showAllServices by remember { mutableStateOf(false) }

    val nextUpcoming: AppointmentRecord? = uiState.appointments.firstOrNull {
        it.status == "confirmed" || it.status == "pending"
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas),
        contentPadding = PaddingValues(bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        // 1. Clean App Header
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    BrandMonogram(size = 42.dp, darkBackground = !c.isDark)
                    Column {
                        Text(
                            text = "Hello, ${uiState.patient?.fullName?.split(" ")?.firstOrNull() ?: "Patient"}",
                            style = MaterialTheme.typography.titleLarge,
                            color = c.textPrimary,
                        )
                        Text(
                            text = uiState.patient?.city?.ifBlank { "Visakhapatnam" } ?: "Visakhapatnam",
                            style = MaterialTheme.typography.bodyMedium,
                            color = c.textMuted,
                        )
                    }
                }
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box {
                        Surface(
                            shape = CircleShape,
                            color = c.surface,
                            border = BorderStroke(1.dp, c.hairline),
                            shadowElevation = 1.dp,
                        ) {
                            IconButton(onClick = onOpenNotifications) {
                                Icon(
                                    imageVector = Icons.Rounded.Notifications,
                                    contentDescription = "Notifications",
                                    tint = c.secondary,
                                )
                            }
                        }
                        if (uiState.unreadNotificationCount > 0) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .padding(top = 2.dp, end = 2.dp)
                                    .size(18.dp)
                                    .clip(CircleShape)
                                    .background(c.danger),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = if (uiState.unreadNotificationCount > 9) "9+" else uiState.unreadNotificationCount.toString(),
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = SurfaceWhite,
                                )
                            }
                        }
                    }

                    Surface(
                        shape = CircleShape,
                        color = c.surface,
                        border = BorderStroke(1.dp, c.hairline),
                        shadowElevation = 1.dp,
                    ) {
                        IconButton(onClick = {
                            context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:${uiState.siteConfig.doctor.phone}")))
                        }) {
                            Icon(Icons.Rounded.Call, contentDescription = "Call Clinic", tint = c.secondary)
                        }
                    }
                }
            }
        }

        // 2. Native Physician Quick-Consult Card
        item {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.hairline),
                shadowElevation = 3.dp,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(66.dp)
                                .clip(RoundedCornerShape(18.dp))
                                .border(1.5.dp, c.mintAccent, RoundedCornerShape(18.dp))
                                .background(c.mintSoft),
                        ) {
                            Image(
                                painter = painterResource(id = R.drawable.doctor_profile),
                                contentDescription = "Dr. Kanugula Sudheer",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize(),
                            )
                        }

                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(3.dp),
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                            ) {
                                Text(
                                    text = uiState.siteConfig.doctor.name,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 16.sp,
                                    color = c.textPrimary,
                                )
                                Icon(Icons.Rounded.Verified, contentDescription = null, tint = c.secondary, modifier = Modifier.size(16.dp))
                            }
                            Text(
                                text = uiState.siteConfig.doctor.qualifications,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = c.secondary,
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(Icons.Rounded.LocationOn, contentDescription = null, tint = c.textMuted, modifier = Modifier.size(13.dp))
                                Text("MVP Colony • Visakhapatnam", fontSize = 12.sp, color = c.textMuted)
                            }
                            Text(
                                text = "Assists senior citizens with chronic metabolic conditions",
                                fontSize = 11.sp,
                                color = c.textMuted,
                                lineHeight = 15.sp,
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        PrimaryClinicButton(
                            onClick = { onBookMode("in_person") },
                            modifier = Modifier.weight(1f),
                            height = 46.dp,
                        ) {
                            Icon(Icons.Rounded.CalendarMonth, contentDescription = null, tint = c.mintAccent, modifier = Modifier.size(17.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Clinic Visit", color = SurfaceWhite, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }

                        SecondaryClinicButton(
                            onClick = { onBookMode("online_video") },
                            modifier = Modifier.weight(1f),
                            height = 46.dp,
                            borderColor = c.secondary.copy(alpha = 0.4f),
                        ) {
                            Icon(Icons.Rounded.VideoCall, contentDescription = null, tint = c.secondary, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Video Call", color = c.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }

        // 3. Upcoming Appointment Ticket Card
        if (nextUpcoming != null) {
            item {
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = c.featuredCardBg,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp)
                        .clickable { onOpenVisits() },
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text("UPCOMING VISIT", color = c.mintAccent, style = MaterialTheme.typography.labelSmall)
                            Surface(shape = RoundedCornerShape(50), color = SurfaceWhite.copy(alpha = 0.16f)) {
                                Text(
                                    text = nextUpcoming.status.uppercase(),
                                    color = SurfaceWhite,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                )
                            }
                        }

                        Text(
                            text = if (nextUpcoming.consultationType == "online_video") "Online Video Consultation" else "In-Person Clinic Visit",
                            color = SurfaceWhite,
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                        )

                        Text(
                            text = "${nextUpcoming.appointmentDate} at ${nextUpcoming.timeSlot} • Ref: ${nextUpcoming.bookingRef}",
                            color = SurfaceWhite.copy(alpha = 0.85f),
                            fontSize = 13.sp,
                        )

                        if (nextUpcoming.consultationType == "online_video" &&
                            nextUpcoming.status == "confirmed" &&
                            !nextUpcoming.videoRoomCode.isNullOrBlank() &&
                            !nextUpcoming.videoPatientToken.isNullOrBlank()
                        ) {
                            PrimaryClinicButton(
                                onClick = { onJoinVideo(nextUpcoming) },
                                containerColor = c.mintAccent,
                                contentColor = Color(0xFF123C3A),
                                height = 44.dp,
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Icon(Icons.Rounded.VideoCall, contentDescription = null, tint = Color(0xFF123C3A))
                                Spacer(Modifier.width(8.dp))
                                Text("Join In-App Video Call", color = Color(0xFF123C3A), fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }

        // 4. General Medicine Consultation Areas
        if (uiState.siteConfig.services.isNotEmpty()) {
            val displayed = if (showAllServices) uiState.siteConfig.services else uiState.siteConfig.services.take(6)
            item {
                Column(
                    modifier = Modifier.padding(horizontal = 20.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Text("CONSULTATION AREAS", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                            Text("How We Can Help", style = MaterialTheme.typography.titleLarge, color = c.textPrimary)
                        }
                        if (uiState.siteConfig.services.size > 6) {
                            TextButton(onClick = { showAllServices = !showAllServices }) {
                                Text(
                                    text = if (showAllServices) "Show Less" else "View All",
                                    color = c.secondary,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                        }
                    }

                    val rows = displayed.chunked(2)
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        rows.forEach { pair ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                pair.forEach { svc ->
                                    ServiceCompactTile(
                                        service = svc,
                                        imageUrl = repository.resolveImageUrl(svc.imageUrl),
                                        onClick = { selectedService = svc },
                                        modifier = Modifier.weight(1f),
                                    )
                                }
                                if (pair.size == 1) Spacer(Modifier.weight(1f))
                            }
                        }
                    }
                }
            }
        }

        // 5. Practice Highlights
        item {
            Column(
                modifier = Modifier.padding(horizontal = 20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text("CARE STANDARDS", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    PrincipleTile("Patient First", "Unrushed attention", Icons.Rounded.Favorite, Modifier.weight(1f))
                    PrincipleTile("Clear Guidance", "Plain explanations", Icons.Rounded.Shield, Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    PrincipleTile("Live Slots", "Zero phone queues", Icons.Rounded.Schedule, Modifier.weight(1f))
                    PrincipleTile("Clinic & Video", "Flexible access", Icons.Rounded.MedicalServices, Modifier.weight(1f))
                }
            }
        }

        // 6. Health Guides Carousel
        if (uiState.articles.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Text("HEALTH AWARENESS", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                            Text("Patient Guides", style = MaterialTheme.typography.titleLarge, color = c.textPrimary)
                        }
                        TextButton(onClick = onOpenHealthTab) {
                            Text("See All", color = c.secondary, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 20.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        items(uiState.articles.take(4), key = { it.slug }) { article ->
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = c.surface,
                                border = BorderStroke(1.dp, c.hairline),
                                modifier = Modifier
                                    .width(250.dp)
                                    .clickable { onOpenArticle(article) },
                            ) {
                                Column {
                                    AsyncImage(
                                        model = repository.resolveImageUrl(article.imageUrl),
                                        contentDescription = article.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(110.dp)
                                            .background(c.mintSoft),
                                    )
                                    Column(
                                        modifier = Modifier.padding(14.dp),
                                        verticalArrangement = Arrangement.spacedBy(5.dp),
                                    ) {
                                        Text(article.category, color = c.secondary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                        Text(
                                            article.title,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 14.sp,
                                            color = c.textPrimary,
                                            maxLines = 2,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Text("Read Guide", color = c.secondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                            Spacer(Modifier.width(4.dp))
                                            Icon(Icons.AutoMirrored.Rounded.ArrowForward, contentDescription = null, tint = c.secondary, modifier = Modifier.size(13.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    selectedService?.let { svc ->
        ModalBottomSheet(
            onDismissRequest = { selectedService = null },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = c.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Text("GENERAL MEDICINE FOCUS", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                Text(svc.title, style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
                Text(svc.overview, style = MaterialTheme.typography.bodyLarge, color = c.textPrimary)

                if (svc.whenToSeekAdvice.isNotEmpty()) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = c.canvas,
                        border = BorderStroke(1.dp, c.hairline),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text("When to seek medical advice", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = c.textPrimary)
                            svc.whenToSeekAdvice.forEach { pt ->
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Icon(Icons.Rounded.CheckCircle, contentDescription = null, tint = c.secondary, modifier = Modifier.size(16.dp))
                                    Text(pt, style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
                                }
                            }
                        }
                    }
                }

                PrimaryClinicButton(
                    onClick = {
                        selectedService = null
                        onBookMode("in_person")
                    },
                    modifier = Modifier.fillMaxWidth(),
                    height = 50.dp,
                ) {
                    Text("Book Consultation", color = SurfaceWhite, fontWeight = FontWeight.Bold)
                }

                Spacer(Modifier.height(14.dp))
            }
        }
    }
}

@Composable
private fun ServiceCompactTile(
    service: MedicalService,
    imageUrl: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val c = ClinicTheme.colors
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.hairline),
        modifier = modifier.clickable { onClick() },
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            AsyncImage(
                model = imageUrl,
                contentDescription = service.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .size(46.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(c.mintSoft),
            )
            Text(
                text = service.title,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                color = c.textPrimary,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun PrincipleTile(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    modifier: Modifier = Modifier,
) {
    val c = ClinicTheme.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.hairline),
        modifier = modifier,
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(c.mintSoft),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = c.secondary, modifier = Modifier.size(17.dp))
            }
            Column {
                Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = c.textPrimary)
                Text(subtitle, fontSize = 11.sp, color = c.textMuted)
            }
        }
    }
}
