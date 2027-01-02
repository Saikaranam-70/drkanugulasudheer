package com.drsudheer.clinic.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.Email
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.MarkEmailRead
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.VideoCall
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.drsudheer.clinic.R
import com.drsudheer.clinic.ui.theme.BrandMonogram
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite
import kotlinx.coroutines.delay

@Composable
fun WelcomeScreen(onContinue: () -> Unit) {
    val c = ClinicTheme.colors

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(20.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                BrandMonogram(size = 44.dp, darkBackground = !c.isDark)
                Column {
                    Text(
                        text = "Plus Sixty",
                        style = MaterialTheme.typography.titleLarge,
                        color = c.textPrimary,
                        fontWeight = FontWeight.ExtraBold,
                    )
                    Text(
                        text = "Dr. Kanugula Sudheer • General Medicine",
                        style = MaterialTheme.typography.bodyMedium,
                        color = c.secondary,
                    )
                }
            }

            // Compact Native Physician Identity Card
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.hairline),
                shadowElevation = 3.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(18.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(82.dp)
                            .clip(CircleShape)
                            .border(2.dp, c.mintAccent, CircleShape)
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
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Text(
                                text = "Dr. Kanugula Sudheer",
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp,
                                color = c.textPrimary,
                            )
                            Icon(
                                imageVector = Icons.Rounded.Verified,
                                contentDescription = null,
                                tint = c.secondary,
                                modifier = Modifier.size(16.dp),
                            )
                        }
                        Text(
                            text = "MD (General Medicine), FIAMS",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = c.secondary,
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Icon(Icons.Rounded.LocationOn, contentDescription = null, tint = c.textMuted, modifier = Modifier.size(13.dp))
                            Text("Sector 5, MVP Colony, Visakhapatnam", fontSize = 12.sp, color = c.textMuted)
                        }
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "Senior Citizens Deserve\nPersonal Attention.",
                    style = MaterialTheme.typography.displaySmall,
                    color = c.textPrimary,
                )
                Text(
                    text = "Assists senior citizens with chronic metabolic conditions. Schedule Visakhapatnam clinic visits or join in-app video consultations.",
                    style = MaterialTheme.typography.bodyLarge,
                    color = c.textMuted,
                )
            }

            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                WelcomeFeatureRow(
                    icon = Icons.Rounded.CalendarMonth,
                    title = "Instant Slot Scheduling",
                    subtitle = "View real-time open clinic and video consultation slots",
                )
                WelcomeFeatureRow(
                    icon = Icons.Rounded.VideoCall,
                    title = "In-App Video Consultations",
                    subtitle = "Consult face-to-face natively inside encrypted rooms",
                )
                WelcomeFeatureRow(
                    icon = Icons.Rounded.Shield,
                    title = "Thoughtful General Medicine",
                    subtitle = "Fever, diabetes, blood pressure, thyroid & preventive care",
                )
            }
        }

        Column(
            modifier = Modifier.padding(top = 28.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            PrimaryClinicButton(
                onClick = onContinue,
                modifier = Modifier.fillMaxWidth(),
                height = 54.dp,
            ) {
                Icon(Icons.Rounded.Email, contentDescription = null, tint = c.mintAccent)
                Spacer(Modifier.width(10.dp))
                Text(
                    text = "Continue with Email",
                    color = SurfaceWhite,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp,
                )
            }
            Text(
                text = "By continuing, you agree to our Privacy Policy & Terms in Profile.",
                style = MaterialTheme.typography.bodyMedium,
                color = c.textMuted,
                fontSize = 11.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

@Composable
private fun WelcomeFeatureRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
) {
    val c = ClinicTheme.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.hairline),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(c.mintSoft),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = c.secondary, modifier = Modifier.size(20.dp))
            }
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = c.textPrimary)
                Text(subtitle, fontSize = 12.sp, color = c.textMuted)
            }
        }
    }
}

@Composable
fun EmailInputScreen(
    loading: Boolean,
    error: String?,
    onBack: () -> Unit,
    onSendOtp: (String) -> Unit,
) {
    val c = ClinicTheme.colors
    var agreed by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 16.dp),
    ) {
        IconButton(onClick = onBack) {
            Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = c.textPrimary)
        }

        Spacer(Modifier.height(14.dp))

        Box(
            modifier = Modifier
                .size(56.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(c.mintSoft),
            contentAlignment = Alignment.Center,
        ) {
            Icon(Icons.Rounded.Email, contentDescription = null, tint = c.secondary, modifier = Modifier.size(28.dp))
        }

        Spacer(Modifier.height(18.dp))

        Text("Enter your email address", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
        Spacer(Modifier.height(8.dp))
        Text(
            text = "We will send a 6-digit verification code. Existing accounts log right in; new accounts complete a brief personal profile.",
            style = MaterialTheme.typography.bodyLarge,
            color = c.textMuted,
        )

        Spacer(Modifier.height(24.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email Address") },
            placeholder = { Text("name@example.com") },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
            shape = RoundedCornerShape(16.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = c.secondary,
                unfocusedBorderColor = c.hairline,
                focusedContainerColor = c.surface,
                unfocusedContainerColor = c.surface,
                focusedTextColor = c.textPrimary,
                unfocusedTextColor = c.textPrimary,
            ),
            modifier = Modifier.fillMaxWidth(),
        )

        if (!error.isNullOrBlank()) {
            Spacer(Modifier.height(12.dp))
            ErrorBanner(error)
        }

        Spacer(Modifier.height(24.dp))

        TermsConsent { agreed = it }
        val enabled = agreed && !loading && email.contains("@")
        PrimaryClinicButton(
            onClick = { onSendOtp(email) },
            enabled = enabled,
            modifier = Modifier.fillMaxWidth(),
            height = 54.dp,
        ) {
            if (loading) {
                CircularProgressIndicator(color = SurfaceWhite, modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
            } else {
                Text(
                    text = "Send Verification Code",
                    color = if (enabled) SurfaceWhite else c.disabledText,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp,
                )
                Spacer(Modifier.width(8.dp))
                Icon(
                    Icons.AutoMirrored.Rounded.ArrowForward,
                    contentDescription = null,
                    tint = if (enabled) c.mintAccent else c.disabledText,
                )
            }
        }
    }
}

@Composable
fun OtpVerifyScreen(
    email: String,
    devOtpHint: String?,
    loading: Boolean,
    error: String?,
    onBack: () -> Unit,
    onResend: () -> Unit,
    onVerify: (String) -> Unit,
) {
    val c = ClinicTheme.colors
    var otp by remember { mutableStateOf("") }
    var secondsLeft by remember { mutableIntStateOf(45) }

    LaunchedEffect(email) {
        secondsLeft = 45
        while (secondsLeft > 0) {
            delay(1000)
            secondsLeft--
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 24.dp, vertical = 16.dp),
    ) {
        IconButton(onClick = onBack) {
            Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = c.textPrimary)
        }

        Spacer(Modifier.height(14.dp))

        Box(
            modifier = Modifier
                .size(56.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(c.mintSoft),
            contentAlignment = Alignment.Center,
        ) {
            Icon(Icons.Rounded.MarkEmailRead, contentDescription = null, tint = c.secondary, modifier = Modifier.size(28.dp))
        }

        Spacer(Modifier.height(18.dp))

        Text("Verify your email", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Enter the 6-digit code sent to $email", style = MaterialTheme.typography.bodyLarge, color = c.textMuted)

        if (!devOtpHint.isNullOrBlank()) {
            Spacer(Modifier.height(14.dp))
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = c.mintSoft,
                border = BorderStroke(1.dp, c.secondary.copy(alpha = 0.25f)),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { otp = devOtpHint },
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("Demo OTP: $devOtpHint", color = c.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("Tap to auto-fill", color = c.secondary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
        }

        Spacer(Modifier.height(24.dp))

        BasicTextField(
            value = otp,
            onValueChange = { value -> otp = value.filter { it.isDigit() }.take(6) },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
            decorationBox = {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    repeat(6) { idx ->
                        val ch = otp.getOrNull(idx)?.toString().orEmpty()
                        val focused = otp.length == idx
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(56.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(c.surface)
                                .border(
                                    width = if (focused) 2.dp else 1.dp,
                                    color = if (focused) c.secondary else c.hairline,
                                    shape = RoundedCornerShape(14.dp),
                                ),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(ch, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = c.textPrimary, textAlign = TextAlign.Center)
                        }
                    }
                }
            },
        )

        if (!error.isNullOrBlank()) {
            Spacer(Modifier.height(14.dp))
            ErrorBanner(error)
        }

        Spacer(Modifier.height(24.dp))

        val enabled = !loading && otp.length == 6
        PrimaryClinicButton(
            onClick = { onVerify(otp) },
            enabled = enabled,
            modifier = Modifier.fillMaxWidth(),
            height = 54.dp,
        ) {
            if (loading) {
                CircularProgressIndicator(color = SurfaceWhite, modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
            } else {
                Text(
                    text = "Verify & Continue",
                    color = if (enabled) SurfaceWhite else c.disabledText,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp,
                )
            }
        }

        Spacer(Modifier.height(14.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (secondsLeft > 0) {
                Text("Resend code in ${secondsLeft}s", style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
            } else {
                TextButton(onClick = {
                    secondsLeft = 45
                    onResend()
                }) {
                    Text("Resend Verification Code", color = c.secondary, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PersonalDetailsScreen(
    email: String,
    loading: Boolean,
    error: String?,
    onSubmit: (fullName: String, phone: String, age: Int, gender: String, bloodGroup: String, city: String) -> Unit,
) {
    val c = ClinicTheme.colors
    var fullName by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var ageText by remember { mutableStateOf("") }
    var gender by remember { mutableStateOf("Male") }
    var bloodGroup by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("Visakhapatnam") }

    val genders = listOf("Male", "Female", "Other")
    val bloodGroups = listOf("A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Box(
            modifier = Modifier
                .size(54.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(c.mintSoft),
            contentAlignment = Alignment.Center,
        ) {
            Icon(Icons.Rounded.Person, contentDescription = null, tint = c.secondary, modifier = Modifier.size(28.dp))
        }

        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text("Complete your profile", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
            Text(
                text = "Verified: $email. Add your personal details once to make future appointment bookings one-tap.",
                style = MaterialTheme.typography.bodyMedium,
                color = c.textMuted,
            )
        }

        OutlinedTextField(
            value = fullName,
            onValueChange = { fullName = it },
            label = { Text("Full Name *") },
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

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it.filter { ch -> ch.isDigit() || ch == '+' }.take(13) },
                label = { Text("Mobile Number *") },
                placeholder = { Text("10-digit") },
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
                value = ageText,
                onValueChange = { ageText = it.filter { ch -> ch.isDigit() }.take(3) },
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
                modifier = Modifier.weight(0.8f),
            )
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Gender *", style = MaterialTheme.typography.labelLarge, color = c.textPrimary)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                genders.forEach { g ->
                    val selected = gender == g
                    FilterChip(
                        selected = selected,
                        onClick = { gender = g },
                        label = { Text(g, color = if (selected) SurfaceWhite else c.textPrimary, fontWeight = FontWeight.SemiBold) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = c.primary,
                            containerColor = c.surface,
                        ),
                    )
                }
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Blood Group (Optional)", style = MaterialTheme.typography.labelLarge, color = c.textPrimary)
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                bloodGroups.forEach { bg ->
                    val selected = bloodGroup == bg
                    FilterChip(
                        selected = selected,
                        onClick = { bloodGroup = if (selected) "" else bg },
                        label = { Text(bg, color = if (selected) SurfaceWhite else c.textPrimary, fontWeight = FontWeight.SemiBold) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = c.secondary,
                            containerColor = c.surface,
                        ),
                    )
                }
            }
        }

        OutlinedTextField(
            value = city,
            onValueChange = { city = it },
            label = { Text("City / Town") },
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

        if (!error.isNullOrBlank()) {
            ErrorBanner(error)
        }

        val ageVal = ageText.toIntOrNull()
        val canSubmit = !loading && fullName.trim().length >= 2 && phone.length >= 10 && ageVal != null && ageVal in 0..120

        PrimaryClinicButton(
            onClick = { onSubmit(fullName, phone, ageVal ?: 30, gender, bloodGroup, city) },
            enabled = canSubmit,
            modifier = Modifier.fillMaxWidth(),
            height = 54.dp,
        ) {
            if (loading) {
                CircularProgressIndicator(color = SurfaceWhite, modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
            } else {
                Text(
                    text = "Create Patient Account",
                    color = if (canSubmit) SurfaceWhite else c.disabledText,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp,
                )
            }
        }
    }
}

@Composable
fun ErrorBanner(message: String) {
    val c = ClinicTheme.colors
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = c.danger.copy(alpha = 0.1f),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Text(
            text = message,
            color = c.danger,
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
        )
    }
}
