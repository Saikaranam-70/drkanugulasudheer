package com.drsudheer.clinic

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.EventNote
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.drsudheer.clinic.data.HealthArticle
import com.drsudheer.clinic.ui.AuthStage
import com.drsudheer.clinic.ui.MainViewModel
import com.drsudheer.clinic.ui.VideoSessionInfo
import com.drsudheer.clinic.ui.screens.BookAppointmentScreen
import com.drsudheer.clinic.ui.screens.EmailInputScreen
import com.drsudheer.clinic.ui.screens.HealthScreen
import com.drsudheer.clinic.ui.screens.HomeScreen
import com.drsudheer.clinic.ui.screens.NativeVideoCallDialog
import com.drsudheer.clinic.ui.screens.OtpVerifyScreen
import com.drsudheer.clinic.ui.screens.PersonalDetailsScreen
import com.drsudheer.clinic.ui.screens.ProfileScreen
import com.drsudheer.clinic.ui.screens.VisitsScreen
import com.drsudheer.clinic.ui.screens.WelcomeScreen
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.DrSudheerTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: MainViewModel = viewModel()
            val uiState by vm.uiState.collectAsState()
            DrSudheerTheme(themePreference = uiState.themePreference) {
                ClinicAppRoot(viewModel = vm)
            }
        }
    }
}

@Composable
fun ClinicAppRoot(viewModel: MainViewModel) {
    val uiState by viewModel.uiState.collectAsState()
    val c = ClinicTheme.colors
    var selectedTab by remember { mutableIntStateOf(0) }
    var selectedArticle by remember { mutableStateOf<HealthArticle?>(null) }
    var activeVideoSession by remember { mutableStateOf<VideoSessionInfo?>(null) }

    val hasUpcomingConfirmed = uiState.appointments.any {
        it.status == "confirmed" || it.status == "pending"
    }
    val initials = (uiState.patient?.fullName ?: "P")
        .split(" ")
        .filter { it.isNotBlank() }
        .take(2)
        .joinToString("") { it.first().uppercase() }
        .ifBlank { "P" }

    when (uiState.authStage) {
        AuthStage.CHECKING_SESSION -> {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(c.canvas),
                contentAlignment = Alignment.Center,
            ) {
                CircularProgressIndicator(color = c.secondary)
            }
        }

        AuthStage.WELCOME -> {
            WelcomeScreen(onContinue = { viewModel.goToEmailAuth() })
        }

        AuthStage.EMAIL_INPUT -> {
            EmailInputScreen(
                loading = uiState.loading,
                error = uiState.error,
                onBack = { viewModel.goToWelcome() },
                onSendOtp = { email -> viewModel.requestOtp(email) },
            )
        }

        AuthStage.OTP_VERIFY -> {
            OtpVerifyScreen(
                email = uiState.pendingEmail,
                devOtpHint = uiState.devOtpHint,
                loading = uiState.loading,
                error = uiState.error,
                onBack = { viewModel.backToEmailInput() },
                onResend = { viewModel.requestOtp(uiState.pendingEmail) },
                onVerify = { otp -> viewModel.verifyOtp(otp) },
            )
        }

        AuthStage.PERSONAL_DETAILS -> {
            PersonalDetailsScreen(
                email = uiState.pendingEmail,
                loading = uiState.loading,
                error = uiState.error,
                onSubmit = { name, phone, age, gender, blood, city ->
                    viewModel.completeProfile(name, phone, age, gender, blood, city)
                },
            )
        }

        AuthStage.AUTHENTICATED -> {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(c.canvas)
                    .statusBarsPadding(),
            ) {
                when (selectedTab) {
                    0 -> HomeScreen(
                        uiState = uiState,
                        repository = viewModel.repository,
                        onBookMode = { mode ->
                            viewModel.loadCalendar(mode)
                            selectedTab = 1
                        },
                        onOpenVisits = {
                            viewModel.refreshAppointments()
                            selectedTab = 2
                        },
                        onOpenHealthTab = {
                            selectedTab = 3
                        },
                        onOpenArticle = { art ->
                            selectedArticle = art
                            selectedTab = 3
                        },
                        onJoinVideo = { appt ->
                            val rc = appt.videoRoomCode
                            val tk = appt.videoPatientToken
                            if (!rc.isNullOrBlank() && !tk.isNullOrBlank()) {
                                activeVideoSession = VideoSessionInfo(
                                    roomCode = rc,
                                    token = tk,
                                    bookingRef = appt.bookingRef,
                                    appointmentDate = appt.appointmentDate,
                                    timeSlot = appt.timeSlot,
                                )
                            }
                        },
                    )

                    1 -> BookAppointmentScreen(
                        uiState = uiState,
                        viewModel = viewModel,
                        onViewMyVisits = {
                            viewModel.refreshAppointments()
                            selectedTab = 2
                        },
                    )

                    2 -> VisitsScreen(
                        uiState = uiState,
                        onRefresh = { viewModel.refreshAppointments() },
                        onCancel = { ref -> viewModel.cancelAppointment(ref) },
                        onBookNew = { selectedTab = 1 },
                        onJoinVideo = { appt ->
                            val rc = appt.videoRoomCode
                            val tk = appt.videoPatientToken
                            if (!rc.isNullOrBlank() && !tk.isNullOrBlank()) {
                                activeVideoSession = VideoSessionInfo(
                                    roomCode = rc,
                                    token = tk,
                                    bookingRef = appt.bookingRef,
                                    appointmentDate = appt.appointmentDate,
                                    timeSlot = appt.timeSlot,
                                )
                            }
                        },
                    )

                    3 -> HealthScreen(
                        uiState = uiState,
                        repository = viewModel.repository,
                        selectedArticle = selectedArticle,
                        onSelectArticle = { selectedArticle = it },
                    )

                    4 -> ProfileScreen(
                        uiState = uiState,
                        viewModel = viewModel,
                    )
                }

                // Floating Glossy Pill Bottom Navbar (matching reference screenshot)
                FloatingGlossyNavBar(
                    selectedTab = selectedTab,
                    hasUpcomingBadge = hasUpcomingConfirmed,
                    patientInitials = initials,
                    onSelectTab = { selectedTab = it },
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .navigationBarsPadding()
                        .padding(horizontal = 20.dp, vertical = 12.dp),
                )
            }

            activeVideoSession?.let { session ->
                NativeVideoCallDialog(
                    session = session,
                    wsUrl = viewModel.repository.buildVideoWsUrl(session.roomCode, session.token),
                    patientName = uiState.patient?.fullName ?: "Patient",
                    onDismiss = { activeVideoSession = null },
                )
            }
        }
    }
}

@Composable
private fun FloatingGlossyNavBar(
    selectedTab: Int,
    hasUpcomingBadge: Boolean,
    patientInitials: String,
    onSelectTab: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val c = ClinicTheme.colors
    val sheenTop = if (c.isDark) Color.White.copy(alpha = 0.08f) else Color.White.copy(alpha = 0.65f)

    Surface(
        shape = RoundedCornerShape(50),
        color = c.navPillBg,
        border = BorderStroke(1.dp, c.navPillBorder),
        shadowElevation = 14.dp,
        modifier = modifier
            .fillMaxWidth()
            .height(64.dp),
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(sheenTop, Color.Transparent),
                    ),
                ),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 12.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                val iconTabs = listOf(
                    0 to Icons.Rounded.Home,
                    1 to Icons.Rounded.CalendarMonth,
                    2 to Icons.AutoMirrored.Rounded.EventNote,
                    3 to Icons.Rounded.Favorite,
                )

                iconTabs.forEach { (idx, icon) ->
                    val selected = selectedTab == idx
                    Box(
                        modifier = Modifier
                            .size(46.dp)
                            .clip(CircleShape)
                            .background(if (selected) c.navSelectedBg else Color.Transparent)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                            ) { onSelectTab(idx) },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = null,
                            tint = if (selected) c.navActiveIcon else c.navInactiveIcon,
                            modifier = Modifier.size(23.dp),
                        )
                        if (idx == 2 && hasUpcomingBadge) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .offset(x = (-7).dp, y = 7.dp)
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(if (selected) c.mintAccent else c.danger),
                            )
                        }
                    }
                }

                // Profile Initials Avatar Tab
                val profileSelected = selectedTab == 4
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(if (profileSelected) c.navSelectedBg else Color.Transparent)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null,
                        ) { onSelectTab(4) },
                    contentAlignment = Alignment.Center,
                ) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(if (profileSelected) c.mintAccent else c.mintSoft),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = patientInitials,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (profileSelected) Color(0xFF123C3A) else c.primary,
                        )
                    }
                }
            }
        }
    }
}
