package com.drsudheer.clinic

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import com.drsudheer.clinic.notifications.NotificationHelper
import com.drsudheer.clinic.ui.AuthStage
import com.drsudheer.clinic.ui.MainViewModel
import com.drsudheer.clinic.ui.VideoSessionInfo
import com.drsudheer.clinic.ui.screens.BookAppointmentScreen
import com.drsudheer.clinic.ui.screens.EmailInputScreen
import com.drsudheer.clinic.ui.screens.HomeScreen
import com.drsudheer.clinic.ui.screens.NativeVideoCallDialog
import com.drsudheer.clinic.ui.screens.NotificationsDialog
import com.drsudheer.clinic.ui.screens.OtpVerifyScreen
import com.drsudheer.clinic.ui.screens.PersonalDetailsScreen
import com.drsudheer.clinic.ui.screens.ProfileScreen
import com.drsudheer.clinic.ui.screens.VisitsScreen
import com.drsudheer.clinic.ui.screens.WelcomeScreen
import com.drsudheer.clinic.ui.theme.BrandMonogram
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.DrSudheerTheme
import com.razorpay.Checkout
import com.razorpay.PaymentData
import com.razorpay.PaymentResultWithDataListener

class MainActivity : ComponentActivity(), PaymentResultWithDataListener {
    private val pendingNotificationRoute = mutableStateOf<String?>(null)
    private var attachedViewModel: MainViewModel? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        runCatching { Checkout.preload(applicationContext) }
        pendingNotificationRoute.value = intent?.getStringExtra(NotificationHelper.EXTRA_TARGET_TAB)
        setContent {
            val vm: MainViewModel = viewModel()
            attachedViewModel = vm
            val uiState by vm.uiState.collectAsState()
            val route by pendingNotificationRoute
            DrSudheerTheme(themePreference = uiState.themePreference) {
                ClinicAppRoot(
                    viewModel = vm,
                    notificationRoute = route,
                    onConsumeNotificationRoute = { pendingNotificationRoute.value = null },
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        intent.getStringExtra(NotificationHelper.EXTRA_TARGET_TAB)?.let { target ->
            pendingNotificationRoute.value = target
        }
    }

    override fun onPaymentSuccess(razorpayPaymentId: String?, paymentData: PaymentData?) {
        val raw = paymentData?.data
        val resolvedOrderId = paymentData?.orderId?.takeIf { it.isNotBlank() }
            ?: raw?.optString("razorpay_order_id")?.takeIf { it.isNotBlank() }
        val resolvedPaymentId = razorpayPaymentId?.takeIf { it.isNotBlank() }
            ?: paymentData?.paymentId?.takeIf { it.isNotBlank() }
            ?: raw?.optString("razorpay_payment_id")?.takeIf { it.isNotBlank() }
        val resolvedSig = paymentData?.signature?.takeIf { it.isNotBlank() }
            ?: raw?.optString("razorpay_signature")?.takeIf { it.isNotBlank() }

        attachedViewModel?.onRazorpayPaymentSuccess(
            orderId = resolvedOrderId,
            paymentId = resolvedPaymentId,
            signature = resolvedSig,
        )
    }

    override fun onPaymentError(code: Int, description: String?, paymentData: PaymentData?) {
        attachedViewModel?.onRazorpayPaymentError(code, description)
    }
}

@Composable
fun ClinicAppRoot(
    viewModel: MainViewModel,
    notificationRoute: String? = null,
    onConsumeNotificationRoute: () -> Unit = {},
) {
    val uiState by viewModel.uiState.collectAsState()
    val c = ClinicTheme.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var selectedTab by remember { mutableIntStateOf(0) }
    var activeVideoSession by remember { mutableStateOf<VideoSessionInfo?>(null) }
    var showNotifications by remember { mutableStateOf(false) }
    var showNotificationRationaleDialog by remember { mutableStateOf(false) }

    val notifPermLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
    ) {
        viewModel.refreshOsNotificationPermission()
    }

    val openSystemNotificationSettings = {
        val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
            putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
        }
        context.startActivity(intent)
    }

    val requestOsNotificationPermission: () -> Unit = {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                showNotificationRationaleDialog = true
            } else {
                openSystemNotificationSettings()
            }
        } else {
            openSystemNotificationSettings()
        }
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                viewModel.refreshOsNotificationPermission()
                if (uiState.authStage == AuthStage.AUTHENTICATED) {
                    viewModel.refreshNotifications(postSystemAlerts = true)
                    viewModel.refreshAppointments()
                    viewModel.refreshPaymentConfig()
                }
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    LaunchedEffect(uiState.authStage) {
        if (uiState.authStage == AuthStage.AUTHENTICATED && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val prefs = context.getSharedPreferences("dr_sudheer_patient", Context.MODE_PRIVATE)
            val alreadyAsked = prefs.getBoolean("asked_post_notif_perm", false)
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
            if (!alreadyAsked && !granted) {
                prefs.edit().putBoolean("asked_post_notif_perm", true).apply()
                showNotificationRationaleDialog = true
            }
        }
    }

    LaunchedEffect(notificationRoute, uiState.authStage) {
        if (uiState.authStage == AuthStage.AUTHENTICATED && !notificationRoute.isNullOrBlank()) {
            when (notificationRoute) {
                "notifications" -> showNotifications = true
                "visits" -> {
                    viewModel.refreshAppointments()
                    selectedTab = 2
                }
                "book" -> selectedTab = 1
                else -> selectedTab = 0
            }
            onConsumeNotificationRoute()
        }
    }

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
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    BrandMonogram(size = 64.dp, darkBackground = !c.isDark)
                    Text(
                        text = "Plus Sixty",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = c.textPrimary,
                    )
                    CircularProgressIndicator(
                        color = c.secondary,
                        modifier = Modifier.size(28.dp),
                        strokeWidth = 2.5.dp,
                    )
                }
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
                        onOpenNotifications = {
                            viewModel.refreshNotifications(postSystemAlerts = false)
                            showNotifications = true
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

                    3 -> ProfileScreen(
                        uiState = uiState,
                        viewModel = viewModel,
                        onRequestOsPermission = requestOsNotificationPermission,
                        onOpenNotifications = {
                            viewModel.refreshNotifications(postSystemAlerts = false)
                            showNotifications = true
                        },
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

            if (showNotifications) {
                NotificationsDialog(
                    uiState = uiState,
                    onDismiss = { showNotifications = false },
                    onRefresh = { viewModel.refreshNotifications(postSystemAlerts = false) },
                    onMarkRead = { viewModel.markNotificationRead(it) },
                    onMarkAllRead = { viewModel.markAllNotificationsRead() },
                    onRequestOsPermission = requestOsNotificationPermission,
                    onNavigateTab = { tab ->
                        if (tab == 2) viewModel.refreshAppointments()
                        selectedTab = tab
                    },
                )
            }

            if (showNotificationRationaleDialog && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                AlertDialog(
                    onDismissRequest = { showNotificationRationaleDialog = false },
                    containerColor = c.surface,
                    title = {
                        Text(
                            text = "Stay Updated on Appointments",
                            color = c.textPrimary,
                            fontWeight = FontWeight.Bold,
                        )
                    },
                    text = {
                        Text(
                            text = "Plus Sixty sends notifications for booking confirmations, video consultation room alerts, and 24-hour / 30-minute visit reminders. You can customize or disable alerts anytime in Profile.",
                            color = c.textMuted,
                            fontSize = 13.sp,
                        )
                    },
                    confirmButton = {
                        Button(
                            onClick = {
                                showNotificationRationaleDialog = false
                                notifPermLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = c.primary,
                                contentColor = Color.White,
                            ),
                        ) {
                            Text("Allow Notifications", color = Color.White, fontWeight = FontWeight.SemiBold)
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { showNotificationRationaleDialog = false }) {
                            Text("Not Now", color = c.textMuted)
                        }
                    },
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
                val profileSelected = selectedTab == 3
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(if (profileSelected) c.navSelectedBg else Color.Transparent)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null,
                        ) { onSelectTab(3) },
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
