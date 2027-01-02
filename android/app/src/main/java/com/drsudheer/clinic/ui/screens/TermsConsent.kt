package com.drsudheer.clinic.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.drsudheer.clinic.ui.theme.ClinicTheme

internal val practiceTerms = listOf(
    "1. Medical emergencies" to "Video consultations and clinic visits are not available for medical emergencies. Contact emergency services or go to the nearest hospital immediately. Do not wait for a booking or a reply.",
    "2. Fees and confirmation" to "A clinic visit costs ₹700 and a video consultation costs ₹500 per patient. Pay in advance through Razorpay. Your booking reference acknowledges payment. The clinic confirms availability separately. Medicines, tests and procedures may cost extra.",
    "3. Cancellations and refunds" to "Cancel in My Visits or call the clinic before the appointment. At least 24 hours before the start, the refund is 100%. With less than 24 hours remaining, the refund is 50% (₹350 for clinic or ₹250 for video at current fees). A missed appointment without cancellation receives no refund.",
    "4. Clinic cancellations and payment issues" to "If the clinic cancels or cannot offer your slot, you receive a full refund. Duplicate payments are refunded in full. If a technical problem prevents completion of a video consultation, contact the clinic for free rescheduling or a full refund. Approved refunds usually reach the original payment method within 5–7 working days.",
    "5. Rescheduling and arrival" to "Contact the clinic at least 12 hours ahead to reschedule once free of charge, subject to availability. The clinic may reschedule for emergencies or doctor unavailability. Arrive 10 minutes early or join video 5 minutes early. After a 15-minute grace period you may need another booking.",
    "6. Follow-up visits" to "With the doctor’s approval, one follow-up for the same condition within seven days is free. Contact the clinic before paying to arrange it. New concerns and later visits carry the applicable fee.",
    "7. Registration and patient information" to "By booking you accept these terms, the Privacy Policy and the Refund and Cancellation Policy. Give accurate identity, age, contact and medical details. Caregivers need the patient’s permission. Share symptoms, reports, medicines and allergies. Tell the doctor about worsening symptoms or adverse reactions.",
    "8. Video consent and privacy" to "Video visits require patient consent. The doctor may check identity and consent. Use a private space, stable internet, camera and microphone. Identify anyone present. Obtain everyone’s permission before recording, photographing or sharing the consultation.",
    "9. Medical advice" to "Video limits physical examination. The doctor may recommend an in-person visit, tests or specialist care. Prescribing depends on clinical judgment and applicable rules. A prescription or particular outcome cannot be guaranteed.",
    "10. Data and security" to "The clinic uses information for care, appointments and payments as described in the Privacy Policy. It may share necessary data with authorised providers or as required by law. You may request account deletion subject to medical record retention duties. Keep receipts and booking references. Contact the clinic before paying again if debited without a booking. Keep passwords, OTPs and UPI PINs private.",
    "11. Conduct and legal rights" to "Respect staff. Fraud, abuse, prescription misuse or unauthorised sharing may lead to account restrictions under applicable law. Technical interruptions may affect access. Indian law governs these terms and responsibility for service failures and care. Your statutory rights and access to competent courts and consumer forums remain protected.",
    "12. Updates and contact" to "Material changes will be communicated through the app or website. Review the policies and fee before booking. Call 9440412613 or visit Plus Sixty, Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, Sector 5, MVP Colony, Visakhapatnam, Andhra Pradesh.",
)

@Composable
internal fun TermsConsent(video: Boolean = false, onAccept: (Boolean) -> Unit) {
    var open by remember { mutableStateOf(false) }
    var reviewed by remember { mutableStateOf(false) }
    var accepted by remember { mutableStateOf(false) }
    var videoConsent by remember { mutableStateOf(false) }
    val colors = ClinicTheme.colors
    TextButton(onClick = { open = true }) {
        Text("Read Terms & Conditions", color = colors.secondary)
    }
    if (!reviewed) Text("Scroll to the end of the terms to enable acceptance.", color = colors.textMuted)
    Row(verticalAlignment = Alignment.CenterVertically) {
        Checkbox(checked = accepted, enabled = reviewed, onCheckedChange = {
            accepted = it
            onAccept(it && (!video || videoConsent))
        })
        Text("I agree to the Terms & Conditions, Privacy Policy and Refund & Cancellation Policy.", color = colors.textPrimary)
    }
    if (video) Row(verticalAlignment = Alignment.CenterVertically) {
        Checkbox(checked = videoConsent, onCheckedChange = {
            videoConsent = it
            onAccept(accepted && it)
        })
        Text("I consent to a video consultation and understand that an in-person examination may be needed.", color = colors.textPrimary)
    }
    if (open) {
        val scroll = rememberScrollState()
        AlertDialog(
            onDismissRequest = { open = false },
            title = { Text("Terms & Conditions") },
            text = {
                Column(Modifier.verticalScroll(scroll), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    practiceTerms.forEach { (heading, body) ->
                        Text(heading, style = MaterialTheme.typography.titleMedium)
                        Text(body, style = MaterialTheme.typography.bodyLarge)
                    }
                }
            },
            confirmButton = {
                TextButton(enabled = scroll.value == scroll.maxValue, onClick = {
                    reviewed = true
                    open = false
                }) { Text("I have read the terms") }
            },
            dismissButton = { TextButton(onClick = { open = false }) { Text("Close") } }
        )
    }
}
