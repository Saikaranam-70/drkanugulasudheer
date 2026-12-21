package com.drsudheer.clinic.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Chat
import androidx.compose.material.icons.automirrored.rounded.Logout
import androidx.compose.material.icons.rounded.BrightnessAuto
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.DeleteForever
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Gavel
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.LocalHospital
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.PrivacyTip
import androidx.compose.material.icons.rounded.SupportAgent
import androidx.compose.material.icons.rounded.VideoCall
import androidx.compose.material.icons.rounded.WarningAmber
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.drsudheer.clinic.BuildConfig
import com.drsudheer.clinic.ui.AppUiState
import com.drsudheer.clinic.ui.MainViewModel
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SecondaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite
import com.drsudheer.clinic.ui.theme.ThemePreference

private enum class LegalDocType {
    PRIVACY,
    TERMS,
    REFUND,
    PRICING,
    TELEMEDICINE,
    EMERGENCY,
    CLINIC_INFO,
}

@Composable
fun ProfileScreen(
    uiState: AppUiState,
    viewModel: MainViewModel,
    onRequestOsPermission: () -> Unit,
    onOpenNotifications: () -> Unit,
) {
    val c = ClinicTheme.colors
    val context = LocalContext.current
    val patient = uiState.patient
    var editing by remember { mutableStateOf(false) }
    var activeDoc by remember { mutableStateOf<LegalDocType?>(null) }
    var confirmDelete by remember { mutableStateOf(false) }

    var editName by remember(patient) { mutableStateOf(patient?.fullName.orEmpty()) }
    var editPhone by remember(patient) { mutableStateOf(patient?.phone.orEmpty()) }
    var editAge by remember(patient) { mutableStateOf(patient?.age?.toString().orEmpty()) }
    var editCity by remember(patient) { mutableStateOf(patient?.city.orEmpty()) }
    var editBlood by remember(patient) { mutableStateOf(patient?.bloodGroup.orEmpty()) }

    val initials = (patient?.fullName ?: "P")
        .split(" ")
        .filter { it.isNotBlank() }
        .take(2)
        .joinToString("") { it.first().uppercase() }
        .ifBlank { "P" }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas)
            .verticalScroll(rememberScrollState())
            .padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("PATIENT ACCOUNT & SETTINGS", color = c.secondary, style = MaterialTheme.typography.labelSmall)
            Text("Profile & Preferences", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
        }

        // 1. Enterprise Patient Identity Card
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = c.featuredCardBg,
            shadowElevation = 4.dp,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(54.dp)
                                .clip(CircleShape)
                                .background(c.mintAccent),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(initials, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color(0xFF123C3A))
                        }
                        Column {
                            Text(patient?.fullName ?: "Patient", fontWeight = FontWeight.Bold, fontSize = 17.sp, color = SurfaceWhite)
                            Text(patient?.email.orEmpty(), fontSize = 12.sp, color = c.mintAccent)
                        }
                    }
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = SurfaceWhite.copy(alpha = 0.14f),
                        modifier = Modifier.clickable { editing = true },
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Icon(Icons.Rounded.Edit, contentDescription = null, tint = c.mintAccent, modifier = Modifier.size(14.dp))
                            Text("Edit", color = SurfaceWhite, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }

                HorizontalDivider(color = SurfaceWhite.copy(alpha = 0.14f))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    StatLightItem("Phone", patient?.phone ?: "—", c.mintAccent)
                    StatLightItem("Age", patient?.age?.let { "$it yrs" } ?: "—", c.mintAccent)
                    StatLightItem("Blood", patient?.bloodGroup?.ifBlank { "—" } ?: "—", c.mintAccent)
                    StatLightItem("City", patient?.city?.ifBlank { "—" } ?: "—", c.mintAccent)
                }
            }
        }

        // 2. Appearance Switcher (System Default / Light / Dark)
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.hairline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text("APPEARANCE", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    val modes = listOf(
                        Triple(ThemePreference.SYSTEM, "System", Icons.Rounded.BrightnessAuto),
                        Triple(ThemePreference.LIGHT, "Light", Icons.Rounded.LightMode),
                        Triple(ThemePreference.DARK, "Dark", Icons.Rounded.DarkMode),
                    )
                    modes.forEach { (pref, label, icon) ->
                        val active = uiState.themePreference == pref
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = if (active) c.primary else c.elevated,
                            border = BorderStroke(1.dp, if (active) c.primary else c.hairline),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { viewModel.setThemePreference(pref) },
                        ) {
                            Column(
                                modifier = Modifier.padding(vertical = 12.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(5.dp),
                            ) {
                                Icon(
                                    imageVector = icon,
                                    contentDescription = label,
                                    tint = if (active) SurfaceWhite else c.secondary,
                                    modifier = Modifier.size(18.dp),
                                )
                                Text(
                                    text = label,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (active) SurfaceWhite else c.textPrimary,
                                )
                            }
                        }
                    }
                }
            }
        }

        // 2.5 Notifications & Reminders Preferences
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.hairline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.NotificationsActive,
                            contentDescription = null,
                            tint = c.secondary,
                            modifier = Modifier.size(18.dp),
                        )
                        Text("NOTIFICATIONS", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                    }
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (uiState.hasOsNotificationPermission) c.mintSoft else c.danger.copy(alpha = 0.14f),
                        modifier = Modifier.clickable {
                            if (!uiState.hasOsNotificationPermission) onRequestOsPermission() else onOpenNotifications()
                        },
                    ) {
                        Text(
                            text = if (uiState.hasOsNotificationPermission) "Allowed" else "Enable Alerts",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (uiState.hasOsNotificationPermission) c.secondary else c.danger,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        )
                    }
                }

                NotificationToggleRow(
                    title = "Appointment Updates",
                    subtitle = "Confirmations, reschedules & cancellations",
                    checked = uiState.notificationPrefs.appointmentUpdatesEnabled,
                    onCheckedChange = { checked ->
                        viewModel.updateNotificationPrefs { it.copy(appointmentUpdatesEnabled = checked) }
                    },
                )
                HorizontalDivider(color = c.hairline)
                NotificationToggleRow(
                    title = "Video Room Alerts",
                    subtitle = "Instant alert when your consultation room opens",
                    checked = uiState.notificationPrefs.videoAlertsEnabled,
                    onCheckedChange = { checked ->
                        viewModel.updateNotificationPrefs { it.copy(videoAlertsEnabled = checked) }
                    },
                )
                HorizontalDivider(color = c.hairline)
                NotificationToggleRow(
                    title = "Visit Reminders",
                    subtitle = "24 hours and 30 minutes before scheduled slots",
                    checked = uiState.notificationPrefs.visitRemindersEnabled,
                    onCheckedChange = { checked ->
                        viewModel.updateNotificationPrefs { it.copy(visitRemindersEnabled = checked) }
                    },
                )

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    SecondaryClinicButton(
                        onClick = { viewModel.sendTestNotification() },
                        height = 42.dp,
                        borderColor = c.secondary.copy(alpha = 0.4f),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Send Test Alert", color = c.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                    SecondaryClinicButton(
                        onClick = onOpenNotifications,
                        height = 42.dp,
                        borderColor = c.hairline,
                        modifier = Modifier.weight(1f),
                    ) {
                        val badge = if (uiState.unreadNotificationCount > 0) " (${uiState.unreadNotificationCount})" else ""
                        Text("Open Inbox$badge", color = c.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }

                uiState.notice?.let { msg ->
                    Text(
                        text = msg,
                        fontSize = 12.sp,
                        color = c.secondary,
                        fontWeight = FontWeight.Medium,
                    )
                }
            }
        }

        // 3. Clinic & Quick Support Actions
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.hairline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text("CLINIC & SUPPORT", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                Text(uiState.siteConfig.doctor.name, style = MaterialTheme.typography.titleMedium, color = c.textPrimary)
                Text(uiState.siteConfig.doctor.qualifications, color = c.secondary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Top) {
                    Icon(Icons.Rounded.LocationOn, contentDescription = null, tint = c.secondary, modifier = Modifier.size(16.dp))
                    Text(uiState.siteConfig.clinic.clinicAddress, style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    PrimaryClinicButton(
                        onClick = {
                            context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:${uiState.siteConfig.doctor.phone}")))
                        },
                        height = 44.dp,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Rounded.Call, contentDescription = null, tint = c.mintAccent, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Call Clinic", color = SurfaceWhite, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }

                    SecondaryClinicButton(
                        onClick = {
                            val wa = uiState.siteConfig.doctor.whatsappNumber.filter { it.isDigit() }
                            val msg = Uri.encode("Hello Doctor, I would like to enquire about booking an appointment.")
                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/$wa?text=$msg")))
                        },
                        height = 44.dp,
                        borderColor = c.secondary.copy(alpha = 0.4f),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.AutoMirrored.Rounded.Chat, contentDescription = null, tint = c.secondary, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("WhatsApp", color = c.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        // 4. Medical & Store Compliance Section
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.hairline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(vertical = 6.dp)) {
                SettingsRow(Icons.Rounded.LocalHospital, "Physician & Clinic Details", "Qualifications, affiliations & hours") {
                    activeDoc = LegalDocType.CLINIC_INFO
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.VideoCall, "Telemedicine & Video Consent", "Indian Telemedicine Guidelines & room privacy") {
                    activeDoc = LegalDocType.TELEMEDICINE
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.WarningAmber, "Medical Emergency Disclaimer", "Important non-emergency care notice") {
                    activeDoc = LegalDocType.EMERGENCY
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.PrivacyTip, "Privacy Policy", "India DPDP Act 2023 & patient data rights") {
                    activeDoc = LegalDocType.PRIVACY
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.Gavel, "Terms & Conditions", "Booking, cancellation & rescheduling terms") {
                    activeDoc = LegalDocType.TERMS
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.Description, "Refund & Cancellation Policy", "Pre-payment & 5–7 day Razorpay refund SLA") {
                    activeDoc = LegalDocType.REFUND
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.Description, "Consultation Fees & Pricing", "Clinic Visit & Video Consultation fees (INR)") {
                    activeDoc = LegalDocType.PRICING
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.SupportAgent, "Patient Support & Contact Page", "Call ${uiState.siteConfig.doctor.phone} or open contact page") {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${BuildConfig.WEB_BASE_URL}/contact")))
                }
                HorizontalDivider(color = c.hairline, modifier = Modifier.padding(horizontal = 16.dp))
                SettingsRow(Icons.Rounded.DeleteForever, "Web Account Deletion Portal", "${BuildConfig.WEB_BASE_URL}/delete-account") {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${BuildConfig.WEB_BASE_URL}/delete-account")))
                }
            }
        }

        // 5. Account Management
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.hairline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                SecondaryClinicButton(
                    onClick = { viewModel.logout() },
                    height = 48.dp,
                    borderColor = c.hairline,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Icon(Icons.AutoMirrored.Rounded.Logout, contentDescription = null, tint = c.textPrimary, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Sign Out", color = c.textPrimary, fontWeight = FontWeight.SemiBold)
                }

                SecondaryClinicButton(
                    onClick = { confirmDelete = true },
                    height = 48.dp,
                    borderColor = c.danger.copy(alpha = 0.4f),
                    contentColor = c.danger,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Icon(Icons.Rounded.DeleteForever, contentDescription = null, tint = c.danger, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Delete Account & Data", color = c.danger, fontWeight = FontWeight.SemiBold)
                }

                Text(
                    text = "App Version ${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE}) • General Medicine Patient App",
                    fontSize = 11.sp,
                    color = c.textMuted,
                    modifier = Modifier.align(Alignment.CenterHorizontally),
                )
            }
        }
    }

    if (editing && patient != null) {
        AlertDialog(
            onDismissRequest = { editing = false },
            containerColor = c.surface,
            title = { Text("Update Personal Details", color = c.textPrimary) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(value = editName, onValueChange = { editName = it }, label = { Text("Full Name") }, singleLine = true)
                    OutlinedTextField(value = editPhone, onValueChange = { editPhone = it }, label = { Text("Mobile Number") }, singleLine = true)
                    OutlinedTextField(value = editAge, onValueChange = { editAge = it.filter { ch -> ch.isDigit() } }, label = { Text("Age") }, singleLine = true)
                    OutlinedTextField(value = editBlood, onValueChange = { editBlood = it }, label = { Text("Blood Group") }, singleLine = true)
                    OutlinedTextField(value = editCity, onValueChange = { editCity = it }, label = { Text("City") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.updateProfile(
                            fullName = editName,
                            phone = editPhone,
                            age = editAge.toIntOrNull() ?: patient.age,
                            gender = patient.gender,
                            bloodGroup = editBlood,
                            city = editCity,
                        )
                        editing = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = c.primary, contentColor = SurfaceWhite),
                ) {
                    Text("Save", color = SurfaceWhite)
                }
            },
            dismissButton = {
                TextButton(onClick = { editing = false }) {
                    Text("Cancel", color = c.textMuted)
                }
            },
        )
    }

    if (confirmDelete) {
        AlertDialog(
            onDismissRequest = { confirmDelete = false },
            containerColor = c.surface,
            title = { Text("Delete Account & Data?", color = c.danger) },
            text = {
                Text(
                    "This permanently deletes your registered email profile, notification inbox, and OTP records from our server immediately. Statutory billing/tax references may be retained only as required by law.",
                    color = c.textMuted,
                    fontSize = 13.sp,
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        confirmDelete = false
                        viewModel.deleteAccount()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = c.danger, contentColor = SurfaceWhite),
                ) {
                    Text("Delete Permanently", color = SurfaceWhite)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmDelete = false }) {
                    Text("Cancel", color = c.textPrimary)
                }
            },
        )
    }

    activeDoc?.let { doc ->
        LegalDocumentDialog(doc = doc, uiState = uiState, onDismiss = { activeDoc = null })
    }
}

@Composable
private fun SettingsRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
) {
    val c = ClinicTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(c.mintSoft),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, tint = c.secondary, modifier = Modifier.size(19.dp))
        }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, color = c.textPrimary)
            Text(subtitle, fontSize = 12.sp, color = c.textMuted)
        }
        Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = c.textMuted)
    }
}

@Composable
private fun StatLightItem(label: String, value: String, labelColor: Color) {
    Column {
        Text(label, fontSize = 11.sp, color = labelColor.copy(alpha = 0.85f))
        Text(value, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SurfaceWhite)
    }
}

@Composable
private fun LegalDocumentDialog(
    doc: LegalDocType,
    uiState: AppUiState,
    onDismiss: () -> Unit,
) {
    val c = ClinicTheme.colors
    val docTitle = when (doc) {
        LegalDocType.PRIVACY -> "Privacy Policy"
        LegalDocType.TERMS -> "Terms & Conditions"
        LegalDocType.REFUND -> "Refund & Cancellation Policy"
        LegalDocType.PRICING -> "Consultation Fees & Pricing"
        LegalDocType.TELEMEDICINE -> "Telemedicine & Video Consent"
        LegalDocType.EMERGENCY -> "Medical Emergency Disclaimer"
        LegalDocType.CLINIC_INFO -> "Physician & Clinic Details"
    }

    val webPolicyUrl: String? = when (doc) {
        LegalDocType.PRIVACY -> "${BuildConfig.WEB_BASE_URL}/privacy-policy"
        LegalDocType.TERMS -> "${BuildConfig.WEB_BASE_URL}/terms-and-conditions"
        LegalDocType.REFUND -> "${BuildConfig.WEB_BASE_URL}/refund-policy"
        LegalDocType.PRICING -> "${BuildConfig.WEB_BASE_URL}/pricing"
        LegalDocType.CLINIC_INFO -> "${BuildConfig.WEB_BASE_URL}/contact"
        else -> null
    }

    val sections: List<Pair<String, String>> = when (doc) {
        LegalDocType.PRIVACY -> listOf(
            "1. Information Collected" to "We collect your email address for OTP authentication, and your full name, mobile number, age, gender, optional blood group, city, and consultation reason to schedule and manage consultations with ${uiState.siteConfig.doctor.name}.",
            "2. Payments & PCI-DSS Security" to "Online pre-payments are processed securely through Razorpay. Plus Sixty never stores card numbers, CVV, or UPI PINs on this device or clinic servers.",
            "3. Video & Audio Privacy" to "Online video consultations use encrypted WebRTC peer-to-peer transport inside the app and are not recorded.",
            "4. Patient Rights (DPDP Act 2023)" to "You may update or permanently delete your account anytime inside Profile -> Delete Account & Data, or online at ${BuildConfig.WEB_BASE_URL}/delete-account.",
        )
        LegalDocType.TERMS -> listOf(
            "1. Appointment Booking" to "Booking a slot submits a consultation request confirmed by the clinic according to live availability.",
            "2. Cancellation Policy" to uiState.siteConfig.clinic.cancellationPolicy.ifBlank { "Please cancel via My Visits or notify ${uiState.siteConfig.doctor.phone} prior to your slot." },
            "3. Rescheduling Policy" to uiState.siteConfig.clinic.reschedulingPolicy.ifBlank { "Appointments may be rescheduled subject to open slots by contacting ${uiState.siteConfig.doctor.phone}." },
            "4. Online Video Conditions" to "Online consultations are intended for non-emergency guidance, report reviews, and follow-ups.",
        )
        LegalDocType.REFUND -> listOf(
            "1. Pre-Paid Consultations" to "Online pre-payments in INR via Razorpay immediately reserve your consultation slot pending clinic confirmation.",
            "2. Clinic Cancellation = 100% Refund" to "If the clinic declines or cancels a pre-paid appointment, a full refund is initiated automatically back to your original UPI, card, or bank account.",
            "3. Processing Timeline" to "Refunds are processed strictly to the original payment method within 5–7 working days via Razorpay.",
            "4. Payment Support" to "For billing or refund queries, contact ${uiState.siteConfig.doctor.phone} (${uiState.siteConfig.clinic.clinicAddress}).",
        )
        LegalDocType.PRICING -> listOf(
            "In-Person Clinic Visit (Visakhapatnam)" to "${uiState.siteConfig.clinic.consultationFeeInPerson.ifBlank { "₹${uiState.paymentConfig.inPersonFeeInr}" }} per visit at ${uiState.siteConfig.clinic.clinicAddress}.",
            "Online Video Consultation" to "${uiState.siteConfig.clinic.consultationFeeVideo.ifBlank { "₹${uiState.paymentConfig.videoFeeInr}" }} per consultation inside encrypted native video rooms.",
            "Accepted Payment Methods" to "UPI (GPay, PhonePe, Paytm, BHIM), Debit/Credit Cards, and NetBanking powered by Razorpay.",
        )
        LegalDocType.TELEMEDICINE -> listOf(
            "Telemedicine Practice Guidelines (India)" to "Remote video consultations are provided in alignment with Indian Telemedicine Practice Guidelines.",
            "Camera & Microphone Permissions" to "Camera and microphone permissions are used solely during active pre-verified video consultations.",
            "Patient Identity & Consent" to "By joining a verified video consultation room, you consent to receive remote medical guidance from ${uiState.siteConfig.doctor.name}.",
        )
        LegalDocType.EMERGENCY -> listOf(
            "Not for Medical Emergencies" to "This application and its video consultation service MUST NOT be used for medical emergencies.",
            "When to Seek Immediate Hospital Care" to "For chest pain, severe breathlessness, sudden weakness, or loss of consciousness, proceed immediately to the nearest hospital emergency department.",
        )
        LegalDocType.CLINIC_INFO -> listOf(
            "Physician" to "${uiState.siteConfig.doctor.name} — ${uiState.siteConfig.doctor.qualifications}",
            "Specialization" to "${uiState.siteConfig.doctor.specialization} • ${uiState.siteConfig.doctor.location}",
            "Clinic Address" to uiState.siteConfig.clinic.clinicAddress,
            "Contact Number" to uiState.siteConfig.doctor.phone,
            "Additional Credentials" to listOfNotNull(
                uiState.siteConfig.doctor.yearsExperience.takeIf { it.isNotBlank() }?.let { "Experience: $it" },
                uiState.siteConfig.doctor.hospitalAffiliations.takeIf { it.isNotBlank() }?.let { "Affiliations: $it" },
                uiState.siteConfig.doctor.registrationNumber.takeIf { it.isNotBlank() }?.let { "Reg No: $it" },
            ).joinToString("\n").ifBlank { "Configurable by clinic via Admin Dashboard" },
        )
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(c.canvas),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(c.surface)
                    .padding(horizontal = 12.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                IconButton(onClick = onDismiss) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = c.textPrimary)
                }
                Icon(Icons.Rounded.Description, contentDescription = null, tint = c.secondary, modifier = Modifier.size(20.dp))
                Text(docTitle, style = MaterialTheme.typography.titleMedium, color = c.textPrimary, fontWeight = FontWeight.Bold)
            }

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                sections.forEach { (heading, body) ->
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.hairline),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Text(heading, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = c.textPrimary)
                            Text(body, style = MaterialTheme.typography.bodyMedium, color = c.textMuted, lineHeight = 20.sp)
                        }
                    }
                }

                if (webPolicyUrl != null) {
                    val context = LocalContext.current
                    PrimaryClinicButton(
                        onClick = {
                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(webPolicyUrl)))
                        },
                        modifier = Modifier.fillMaxWidth(),
                        height = 48.dp,
                    ) {
                        Text("View Full Policy on Website", color = SurfaceWhite, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}

@Composable
private fun NotificationToggleRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
) {
    val c = ClinicTheme.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .padding(end = 12.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Text(title, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, color = c.textPrimary)
            Text(subtitle, fontSize = 12.sp, color = c.textMuted)
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = SurfaceWhite,
                checkedTrackColor = c.secondary,
                uncheckedThumbColor = c.textMuted,
                uncheckedTrackColor = c.elevated,
                uncheckedBorderColor = c.hairline,
            ),
        )
    }
}
