package com.drsudheer.clinic.ui.screens

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ChevronLeft
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.VideoCall
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.drsudheer.clinic.BuildConfig
import com.drsudheer.clinic.data.CalendarDayStatus
import com.drsudheer.clinic.ui.AppUiState
import com.drsudheer.clinic.ui.MainViewModel
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SecondaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.util.Locale

private val STEP_TITLES = listOf(
    "Consultation Type",
    "Select Date",
    "Select Time",
    "Patient Details",
    "Review & Confirm",
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun BookAppointmentScreen(
    uiState: AppUiState,
    viewModel: MainViewModel,
    onViewMyVisits: () -> Unit,
) {
    val c = ClinicTheme.colors
    val context = LocalContext.current
    val patient = uiState.patient
    var currentStep by remember { mutableIntStateOf(1) }

    var patientName by remember(patient) { mutableStateOf(patient?.fullName.orEmpty()) }
    var patientPhone by remember(patient) { mutableStateOf(patient?.phone.orEmpty()) }
    var patientAge by remember(patient) { mutableStateOf(patient?.age?.toString().orEmpty()) }
    var patientGender by remember(patient) { mutableStateOf(patient?.gender ?: "Male") }
    var visitType by remember { mutableStateOf("First Visit") }
    var reason by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        if (uiState.calendarDays.isEmpty()) {
            viewModel.loadCalendar(uiState.bookingMode, uiState.bookingMonth)
        }
    }

    val booked = uiState.latestBooked
    if (booked != null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(c.canvas)
                .verticalScroll(rememberScrollState())
                .padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 110.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.hairline),
                shadowElevation = 4.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(68.dp)
                            .clip(CircleShape)
                            .background(c.mintSoft),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(Icons.Rounded.CheckCircle, contentDescription = null, tint = c.secondary, modifier = Modifier.size(38.dp))
                    }
                    Surface(shape = RoundedCornerShape(50), color = c.mintSoft) {
                        val statusLabel = if (booked.status == "confirmed") "BOOKED" else booked.status.uppercase()
                        Text(
                            text = "STATUS: $statusLabel",
                            color = c.textPrimary,
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                        )
                    }
                    if (booked.paymentStatus == "paid") {
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = Color(0xFF0D9488).copy(alpha = 0.14f),
                        ) {
                            Text(
                                text = "PAID ₹${booked.paymentAmountInr} • RAZORPAY",
                                color = Color(0xFF0D9488),
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                            )
                        }
                    }
                    Text(if (patient?.id == -1) "Demo booking · No charge" else "Appointment Booked", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
                    Text(
                        text = booked.bookingRef,
                        color = c.secondary,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 18.sp,
                    )
                    Text(
                        text = "${booked.appointmentDate} at ${booked.timeSlot}\n${if (booked.consultationType == "online_video") "Online Video Consultation" else "In-Person Clinic Visit"}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = c.textMuted,
                        textAlign = TextAlign.Center,
                    )

                    PrimaryClinicButton(
                        onClick = {
                            viewModel.resetLatestBooked()
                            currentStep = 1
                            onViewMyVisits()
                        },
                        modifier = Modifier.fillMaxWidth(),
                        height = 50.dp,
                    ) {
                        Text("View in My Visits", color = SurfaceWhite, fontWeight = FontWeight.Bold)
                    }

                    SecondaryClinicButton(
                        onClick = {
                            viewModel.resetLatestBooked()
                            currentStep = 1
                        },
                        modifier = Modifier.fillMaxWidth(),
                        height = 48.dp,
                    ) {
                        Text("Book Another Appointment", color = c.textPrimary, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas)
            .verticalScroll(rememberScrollState())
            .padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (currentStep > 1) {
                Surface(
                    shape = CircleShape,
                    color = c.surface,
                    border = BorderStroke(1.dp, c.hairline),
                ) {
                    IconButton(onClick = { currentStep-- }, modifier = Modifier.size(38.dp)) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Previous Step", tint = c.textPrimary, modifier = Modifier.size(18.dp))
                    }
                }
            }
            Column {
                Text("STEP $currentStep OF 5 • ${STEP_TITLES[currentStep - 1].uppercase()}", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                Text(STEP_TITLES[currentStep - 1], style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
            }
        }

        StepperProgressBar(
            totalSteps = 5,
            currentStep = currentStep,
            onStepClick = { if (it < currentStep) currentStep = it },
        )

        if (!uiState.error.isNullOrBlank()) {
            ErrorBanner(uiState.error)
        }

        if (currentStep == 1) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("How would you like to consult Dr. Kanugula Sudheer?", style = MaterialTheme.typography.bodyLarge, color = c.textMuted)

                StepperModeCard(
                    title = "Visakhapatnam Clinic Visit",
                    description = "Visit Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, Sector 5, MVP Colony, Visakhapatnam. Fee: ₹${uiState.paymentConfig.inPersonFeeInr}",
                    icon = Icons.Rounded.LocationOn,
                    selected = uiState.bookingMode == "in_person",
                    onClick = { viewModel.loadCalendar("in_person", uiState.bookingMonth) },
                )

                StepperModeCard(
                    title = "Online Video Consultation",
                    description = "Consult remotely inside a private in-app video room for follow-ups and lab reviews. Fee: ₹${uiState.paymentConfig.videoFeeInr}",
                    icon = Icons.Rounded.VideoCall,
                    selected = uiState.bookingMode == "online_video",
                    onClick = { viewModel.loadCalendar("online_video", uiState.bookingMonth) },
                )

                Spacer(Modifier.height(6.dp))

                PrimaryClinicButton(
                    onClick = {
                        viewModel.loadCalendar(uiState.bookingMode, uiState.bookingMonth)
                        currentStep = 2
                    },
                    modifier = Modifier.fillMaxWidth(),
                    height = 52.dp,
                ) {
                    Text("Continue to Date", color = SurfaceWhite, fontWeight = FontWeight.SemiBold)
                    Spacer(Modifier.width(8.dp))
                    Icon(Icons.AutoMirrored.Rounded.ArrowForward, contentDescription = null, tint = c.mintAccent)
                }
            }
        }

        if (currentStep == 2) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(
                    text = "Showing open dates for ${if (uiState.bookingMode == "online_video") "Online Video Consultation" else "In-Person Clinic Visit"}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = c.textMuted,
                )

                MonthCalendarCard(
                    monthStr = uiState.bookingMonth,
                    days = uiState.calendarDays,
                    selectedDate = uiState.selectedDate,
                    loading = uiState.bookingLoading,
                    onChangeMonth = { viewModel.loadCalendar(uiState.bookingMode, it) },
                    onSelectDate = { viewModel.selectDateAndFetchSlots(it) },
                )

                val dateChosen = uiState.selectedDate.isNotBlank()
                PrimaryClinicButton(
                    onClick = { currentStep = 3 },
                    enabled = dateChosen,
                    modifier = Modifier.fillMaxWidth(),
                    height = 52.dp,
                ) {
                    Text(
                        text = if (dateChosen) "Continue with ${uiState.selectedDate}" else "Select an Open Date",
                        color = if (dateChosen) SurfaceWhite else c.disabledText,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            }
        }

        if (currentStep == 3) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text("Available slots on ${uiState.selectedDate}", style = MaterialTheme.typography.bodyLarge, color = c.textMuted)

                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.hairline),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        if (uiState.bookingLoading && uiState.slots.isEmpty()) {
                            Box(Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                                CircularProgressIndicator(color = c.secondary)
                            }
                        } else if (uiState.slots.none { it.available }) {
                            Text("All slots are booked on this date. Go back to pick another date.", color = c.textMuted, style = MaterialTheme.typography.bodyMedium)
                        } else {
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                uiState.slots.forEach { slot ->
                                    val isSelected = slot.time == uiState.selectedSlot
                                    Surface(
                                        shape = RoundedCornerShape(14.dp),
                                        color = when {
                                            isSelected -> c.primary
                                            slot.available -> c.elevated
                                            else -> c.disabledBg
                                        },
                                        border = BorderStroke(1.dp, if (isSelected) c.primary else c.hairline),
                                        modifier = Modifier.clickable(enabled = slot.available) { viewModel.selectSlot(slot.time) },
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 11.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        ) {
                                            Icon(
                                                Icons.Rounded.Schedule,
                                                contentDescription = null,
                                                tint = if (isSelected) c.mintAccent else if (slot.available) c.secondary else c.disabledText,
                                                modifier = Modifier.size(15.dp),
                                            )
                                            Text(
                                                text = slot.label,
                                                fontSize = 13.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = if (isSelected) SurfaceWhite else if (slot.available) c.textPrimary else c.disabledText,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                val slotChosen = uiState.selectedSlot.isNotBlank()
                PrimaryClinicButton(
                    onClick = { currentStep = 4 },
                    enabled = slotChosen,
                    modifier = Modifier.fillMaxWidth(),
                    height = 52.dp,
                ) {
                    Text(
                        text = if (slotChosen) "Continue to Details" else "Pick a Time Slot",
                        color = if (slotChosen) SurfaceWhite else c.disabledText,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            }
        }

        if (currentStep == 4) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Confirm who is visiting and briefly describe your reason.", style = MaterialTheme.typography.bodyMedium, color = c.textMuted)

                OutlinedTextField(
                    value = patientName,
                    onValueChange = { patientName = it },
                    label = { Text("Patient Full Name *") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = c.secondary,
                        unfocusedBorderColor = c.hairline,
                        focusedContainerColor = c.surface,
                        unfocusedContainerColor = c.surface,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = patientPhone,
                        onValueChange = { patientPhone = it.filter { ch -> ch.isDigit() || ch == '+' }.take(13) },
                        label = { Text("Mobile Number *") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = c.secondary,
                            unfocusedBorderColor = c.hairline,
                            focusedContainerColor = c.surface,
                            unfocusedContainerColor = c.surface,
                        ),
                        modifier = Modifier.weight(1.4f),
                    )
                    OutlinedTextField(
                        value = patientAge,
                        onValueChange = { patientAge = it.filter { ch -> ch.isDigit() }.take(3) },
                        label = { Text("Age *") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = c.secondary,
                            unfocusedBorderColor = c.hairline,
                            focusedContainerColor = c.surface,
                            unfocusedContainerColor = c.surface,
                        ),
                        modifier = Modifier.weight(0.75f),
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Gender", style = MaterialTheme.typography.labelLarge, color = c.textPrimary)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("Male", "Female", "Other").forEach { g ->
                            val selected = patientGender == g
                            FilterChip(
                                selected = selected,
                                onClick = { patientGender = g },
                                label = { Text(g, color = if (selected) SurfaceWhite else c.textPrimary) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = c.primary,
                                    containerColor = c.surface,
                                ),
                            )
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Visit Type", style = MaterialTheme.typography.labelLarge, color = c.textPrimary)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("First Visit", "Follow-up").forEach { vt ->
                            val selected = visitType == vt
                            FilterChip(
                                selected = selected,
                                onClick = { visitType = vt },
                                label = { Text(vt, color = if (selected) SurfaceWhite else c.textPrimary) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = c.primary,
                                    containerColor = c.surface,
                                ),
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = reason,
                    onValueChange = { reason = it },
                    label = { Text("Reason for Consultation *") },
                    placeholder = { Text("Symptoms, fever duration, diabetes/BP checkup, report review...") },
                    minLines = 3,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = c.secondary,
                        unfocusedBorderColor = c.hairline,
                        focusedContainerColor = c.surface,
                        unfocusedContainerColor = c.surface,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                val ageVal = patientAge.toIntOrNull()
                val valid = patientName.trim().length >= 2 && patientPhone.length >= 10 && ageVal != null && reason.trim().length >= 3

                PrimaryClinicButton(
                    onClick = { currentStep = 5 },
                    enabled = valid,
                    modifier = Modifier.fillMaxWidth(),
                    height = 52.dp,
                ) {
                    Text(
                        text = "Review Appointment",
                        color = if (valid) SurfaceWhite else c.disabledText,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Spacer(Modifier.width(8.dp))
                    Icon(
                        Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = if (valid) c.mintAccent else c.disabledText,
                    )
                }
            }
        }

        if (currentStep == 5) {
            val selectedLabel = uiState.slots.firstOrNull { it.time == uiState.selectedSlot }?.label ?: uiState.selectedSlot
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.hairline),
                shadowElevation = 3.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Text("APPOINTMENT SUMMARY", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                    SummaryRow("Doctor", "Dr. Kanugula Sudheer (General Medicine)")
                    SummaryRow(
                        "Consultation Mode",
                        if (uiState.bookingMode == "online_video") "Online Video Consultation" else "In-Person Clinic Visit",
                    )
                    SummaryRow("Date & Time", "${uiState.selectedDate} • $selectedLabel")
                    HorizontalDivider(color = c.hairline)
                    SummaryRow("Patient", "$patientName ($patientAge yrs, $patientGender)")
                    SummaryRow("Mobile", patientPhone)
                    SummaryRow("Visit Type", visitType)
                    SummaryRow("Reason", reason)
                    val activeFee = if (uiState.bookingMode == "online_video") {
                        uiState.paymentConfig.videoFeeInr
                    } else {
                        uiState.paymentConfig.inPersonFeeInr
                    }
                    if (activeFee > 0) {
                        HorizontalDivider(color = c.hairline)
                        SummaryRow(
                            "Consultation Fee",
                            if (uiState.paymentConfig.enabled) "₹$activeFee (Razorpay Pre-Pay)" else "₹$activeFee",
                        )
                    }
                }
            }

            val feeInr = if (uiState.bookingMode == "online_video") {
                uiState.paymentConfig.videoFeeInr
            } else {
                uiState.paymentConfig.inPersonFeeInr
            }
            var agreed by remember(uiState.bookingMode) { mutableStateOf(false) }
            androidx.compose.runtime.key(uiState.bookingMode) {
                TermsConsent(video = uiState.bookingMode == "online_video") { agreed = it }
            }
            val demo = uiState.patient?.id == -1
            val payNow = !demo && uiState.paymentConfig.enabled && feeInr > 0

            PrimaryClinicButton(
                onClick = {
                    viewModel.startBookingOrRazorpay(
                        activity = context.findBookActivity(),
                        patientName = patientName,
                        patientPhone = patientPhone,
                        patientAge = patientAge.toIntOrNull() ?: 30,
                        patientGender = patientGender,
                        reason = reason,
                        visitType = visitType,
                    )
                },
                enabled = agreed && !uiState.bookingLoading,
                modifier = Modifier.fillMaxWidth(),
                height = 54.dp,
            ) {
                if (uiState.bookingLoading) {
                    CircularProgressIndicator(color = SurfaceWhite, modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                } else {
                    Text(
                        text = if (demo) "Simulate booking (no charge)" else if (payNow) "Pay ₹$feeInr & Confirm" else "Confirm Appointment",
                        color = SurfaceWhite,
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                    )
                }
            }

            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text(
                    text = "By booking or paying, you agree to our policies:",
                    fontSize = 11.sp,
                    color = c.textMuted,
                    textAlign = TextAlign.Center,
                )
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Terms & Conditions",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = c.secondary,
                        modifier = Modifier.clickable {
                            context.startActivity(
                                Intent(Intent.ACTION_VIEW, Uri.parse("${BuildConfig.WEB_BASE_URL}/terms-and-conditions")),
                            )
                        },
                    )
                    Text("•", fontSize = 11.sp, color = c.textMuted)
                    Text(
                        text = "Refund Policy",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = c.secondary,
                        modifier = Modifier.clickable {
                            context.startActivity(
                                Intent(Intent.ACTION_VIEW, Uri.parse("${BuildConfig.WEB_BASE_URL}/refund-policy")),
                            )
                        },
                    )
                    Text("•", fontSize = 11.sp, color = c.textMuted)
                    Text(
                        text = "Privacy Policy",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = c.secondary,
                        modifier = Modifier.clickable {
                            context.startActivity(
                                Intent(Intent.ACTION_VIEW, Uri.parse("${BuildConfig.WEB_BASE_URL}/privacy-policy")),
                            )
                        },
                    )
                }
            }
        }
    }
}

private tailrec fun Context.findBookActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findBookActivity()
    else -> null
}

@Composable
private fun StepperProgressBar(
    totalSteps: Int,
    currentStep: Int,
    onStepClick: (Int) -> Unit,
) {
    val c = ClinicTheme.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        for (i in 1..totalSteps) {
            val done = i < currentStep
            val active = i == currentStep
            Box(
                modifier = Modifier
                    .size(28.dp)
                    .clip(CircleShape)
                    .background(
                        when {
                            active -> c.primary
                            done -> c.secondary
                            else -> c.disabledBg
                        },
                    )
                    .clickable(enabled = done) { onStepClick(i) },
                contentAlignment = Alignment.Center,
            ) {
                if (done) {
                    Icon(Icons.Rounded.Check, contentDescription = null, tint = SurfaceWhite, modifier = Modifier.size(15.dp))
                } else {
                    Text(
                        text = "$i",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (active) SurfaceWhite else c.textMuted,
                    )
                }
            }
            if (i < totalSteps) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(3.dp)
                        .background(if (i < currentStep) c.secondary else c.disabledBg),
                )
            }
        }
    }
}

@Composable
private fun StepperModeCard(
    title: String,
    description: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    selected: Boolean,
    onClick: () -> Unit,
) {
    val c = ClinicTheme.colors
    Surface(
        shape = RoundedCornerShape(22.dp),
        color = if (selected) c.featuredCardBg else c.surface,
        border = BorderStroke(1.5.dp, if (selected) c.primary else c.hairline),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
    ) {
        Row(
            modifier = Modifier.padding(18.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(if (selected) SurfaceWhite.copy(alpha = 0.14f) else c.mintSoft),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = if (selected) c.mintAccent else c.secondary, modifier = Modifier.size(24.dp))
            }
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = if (selected) SurfaceWhite else c.textPrimary)
                Text(description, fontSize = 12.sp, color = if (selected) c.mintAccent else c.textMuted)
            }
        }
    }
}

@Composable
private fun MonthCalendarCard(
    monthStr: String,
    days: List<CalendarDayStatus>,
    selectedDate: String,
    loading: Boolean,
    onChangeMonth: (String) -> Unit,
    onSelectDate: (String) -> Unit,
) {
    val c = ClinicTheme.colors
    val ym = runCatching { YearMonth.parse(monthStr) }.getOrElse { YearMonth.now() }
    val currentYm = YearMonth.now()
    val monthTitle = ym.format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH))
    val firstDayOffset = ym.atDay(1).dayOfWeek.value % 7

    Surface(
        shape = RoundedCornerShape(24.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.hairline),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(monthTitle, style = MaterialTheme.typography.titleMedium, color = c.textPrimary, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    IconButton(
                        onClick = { onChangeMonth(ym.minusMonths(1).toString()) },
                        enabled = ym.isAfter(currentYm),
                    ) {
                        Icon(
                            Icons.Rounded.ChevronLeft,
                            contentDescription = "Previous Month",
                            tint = if (ym.isAfter(currentYm)) c.textPrimary else c.textMuted.copy(alpha = 0.35f),
                        )
                    }
                    IconButton(onClick = { onChangeMonth(ym.plusMonths(1).toString()) }) {
                        Icon(Icons.Rounded.ChevronRight, contentDescription = "Next Month", tint = c.textPrimary)
                    }
                }
            }

            Row(modifier = Modifier.fillMaxWidth()) {
                listOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat").forEach { wd ->
                    Text(
                        text = wd,
                        modifier = Modifier.weight(1f),
                        textAlign = TextAlign.Center,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = c.textMuted,
                    )
                }
            }

            if (loading) {
                Box(Modifier.fillMaxWidth().height(200.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = c.secondary)
                }
            } else {
                val cells = List(firstDayOffset) { null } + days
                val rows = cells.chunked(7)
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    rows.forEach { row ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            for (i in 0 until 7) {
                                val cell = row.getOrNull(i)
                                if (cell == null) {
                                    Spacer(Modifier.weight(1f).aspectRatio(1f))
                                } else {
                                    val isSelected = cell.date == selectedDate
                                    val dayNum = cell.date.takeLast(2).toIntOrNull()?.toString() ?: cell.date
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = when {
                                            isSelected -> c.primary
                                            cell.available -> c.elevated
                                            else -> Color.Transparent
                                        },
                                        border = if (cell.available && !isSelected) BorderStroke(1.dp, c.hairline) else null,
                                        modifier = Modifier
                                            .weight(1f)
                                            .aspectRatio(1f)
                                            .clickable(enabled = cell.available) { onSelectDate(cell.date) },
                                    ) {
                                        Column(
                                            modifier = Modifier.fillMaxSize(),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.Center,
                                        ) {
                                            Text(
                                                text = dayNum,
                                                fontSize = 13.sp,
                                                fontWeight = if (isSelected || cell.available) FontWeight.Bold else FontWeight.Normal,
                                                color = when {
                                                    isSelected -> SurfaceWhite
                                                    cell.available -> c.textPrimary
                                                    else -> c.textMuted.copy(alpha = 0.4f)
                                                },
                                            )
                                            if (cell.available && !isSelected) {
                                                Box(
                                                    modifier = Modifier
                                                        .size(4.dp)
                                                        .clip(CircleShape)
                                                        .background(c.secondary),
                                                )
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
    }
}

@Composable
private fun SummaryRow(label: String, value: String) {
    val c = ClinicTheme.colors
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = c.textMuted)
        Text(value, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = c.textPrimary)
    }
}
