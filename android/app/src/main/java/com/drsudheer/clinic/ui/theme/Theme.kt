package com.drsudheer.clinic.ui.theme

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

enum class ThemePreference(val label: String) {
    SYSTEM("System Default"),
    LIGHT("Light"),
    DARK("Dark"),
}

@Immutable
data class ClinicColors(
    val isDark: Boolean,
    val canvas: Color,
    val surface: Color,
    val elevated: Color,
    val primary: Color,
    val onPrimary: Color,
    val secondary: Color,
    val mintAccent: Color,
    val mintSoft: Color,
    val textPrimary: Color,
    val textMuted: Color,
    val hairline: Color,
    val disabledBg: Color,
    val disabledText: Color,
    val featuredCardBg: Color,
    val featuredCardText: Color,
    val navPillBg: Color,
    val navPillBorder: Color,
    val navSelectedBg: Color,
    val navActiveIcon: Color,
    val navInactiveIcon: Color,
    val success: Color,
    val warning: Color,
    val danger: Color,
)

val LightClinicColors = ClinicColors(
    isDark = false,
    canvas = Color(0xFFF5F8F7),
    surface = Color(0xFFFFFFFF),
    elevated = Color(0xFFEBF3F0),
    primary = Color(0xFF123C3A),
    onPrimary = Color(0xFFFFFFFF),
    secondary = Color(0xFF1C7770),
    mintAccent = Color(0xFFB9E4D8),
    mintSoft = Color(0xFFE6F4F0),
    textPrimary = Color(0xFF152928),
    textMuted = Color(0xFF607370),
    hairline = Color(0x1C123C3A),
    disabledBg = Color(0xFFD5E0DD),
    disabledText = Color(0xFF667976),
    featuredCardBg = Color(0xFF123C3A),
    featuredCardText = Color(0xFFFFFFFF),
    navPillBg = Color(0xF0FFFFFF),
    navPillBorder = Color(0x24123C3A),
    navSelectedBg = Color(0xFF123C3A),
    navActiveIcon = Color(0xFFFFFFFF),
    navInactiveIcon = Color(0xFF627572),
    success = Color(0xFF16794C),
    warning = Color(0xFFB45309),
    danger = Color(0xFFBE123C),
)

val DarkClinicColors = ClinicColors(
    isDark = true,
    canvas = Color(0xFF0A1413),
    surface = Color(0xFF12211F),
    elevated = Color(0xFF192E2B),
    primary = Color(0xFF218B80),
    onPrimary = Color(0xFFFFFFFF),
    secondary = Color(0xFF39B5A8),
    mintAccent = Color(0xFFB9E4D8),
    mintSoft = Color(0xFF1B3531),
    textPrimary = Color(0xFFEDF5F3),
    textMuted = Color(0xFF93ABA7),
    hairline = Color(0x26B9E4D8),
    disabledBg = Color(0xFF233835),
    disabledText = Color(0xFF758D89),
    featuredCardBg = Color(0xFF153431),
    featuredCardText = Color(0xFFFFFFFF),
    navPillBg = Color(0xEB152523),
    navPillBorder = Color(0x33B9E4D8),
    navSelectedBg = Color(0xFF218B80),
    navActiveIcon = Color(0xFFFFFFFF),
    navInactiveIcon = Color(0xFF95ADA9),
    success = Color(0xFF34D399),
    warning = Color(0xFFFBBF24),
    danger = Color(0xFFFB7185),
)

val LocalClinicColors = staticCompositionLocalOf { LightClinicColors }

object ClinicTheme {
    val colors: ClinicColors
        @Composable get() = LocalClinicColors.current
}

// Legacy top-level constants kept for convenience where static fallback is needed
val ForestPrimary = Color(0xFF123C3A)
val TealSecondary = Color(0xFF1C7770)
val MintAccent = Color(0xFFB9E4D8)
val SurfaceWhite = Color(0xFFFFFFFF)
val DangerRose = Color(0xFFBE123C)

private val ClinicTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 28.sp,
        lineHeight = 34.sp,
        letterSpacing = (-0.4).sp,
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 23.sp,
        lineHeight = 29.sp,
        letterSpacing = (-0.3).sp,
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 19.sp,
        lineHeight = 25.sp,
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp,
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp,
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 19.sp,
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 18.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 11.sp,
        letterSpacing = 1.sp,
    ),
)

private val ClinicShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun DrSudheerTheme(
    themePreference: ThemePreference = ThemePreference.SYSTEM,
    content: @Composable () -> Unit,
) {
    val isDark = when (themePreference) {
        ThemePreference.SYSTEM -> isSystemInDarkTheme()
        ThemePreference.LIGHT -> false
        ThemePreference.DARK -> true
    }

    val clinicColors = if (isDark) DarkClinicColors else LightClinicColors

    val materialScheme = if (isDark) {
        darkColorScheme(
            primary = clinicColors.primary,
            onPrimary = clinicColors.onPrimary,
            primaryContainer = clinicColors.mintSoft,
            onPrimaryContainer = clinicColors.mintAccent,
            secondary = clinicColors.secondary,
            onSecondary = Color.White,
            background = clinicColors.canvas,
            onBackground = clinicColors.textPrimary,
            surface = clinicColors.surface,
            onSurface = clinicColors.textPrimary,
            surfaceVariant = clinicColors.elevated,
            onSurfaceVariant = clinicColors.textMuted,
            outline = clinicColors.hairline,
            error = clinicColors.danger,
        )
    } else {
        lightColorScheme(
            primary = clinicColors.primary,
            onPrimary = clinicColors.onPrimary,
            primaryContainer = clinicColors.mintSoft,
            onPrimaryContainer = clinicColors.primary,
            secondary = clinicColors.secondary,
            onSecondary = Color.White,
            background = clinicColors.canvas,
            onBackground = clinicColors.textPrimary,
            surface = clinicColors.surface,
            onSurface = clinicColors.textPrimary,
            surfaceVariant = clinicColors.elevated,
            onSurfaceVariant = clinicColors.textMuted,
            outline = clinicColors.hairline,
            error = clinicColors.danger,
        )
    }

    CompositionLocalProvider(LocalClinicColors provides clinicColors) {
        MaterialTheme(
            colorScheme = materialScheme,
            typography = ClinicTypography,
            shapes = ClinicShapes,
            content = content,
        )
    }
}

@Composable
fun PrimaryClinicButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    height: Dp = 52.dp,
    containerColor: Color = ClinicTheme.colors.primary,
    contentColor: Color = ClinicTheme.colors.onPrimary,
    content: @Composable RowScope.() -> Unit,
) {
    val c = ClinicTheme.colors
    Button(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(50),
        colors = ButtonDefaults.buttonColors(
            containerColor = containerColor,
            contentColor = contentColor,
            disabledContainerColor = c.disabledBg,
            disabledContentColor = c.disabledText,
        ),
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
        modifier = modifier.height(height),
        content = content,
    )
}

@Composable
fun SecondaryClinicButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    height: Dp = 52.dp,
    borderColor: Color = ClinicTheme.colors.hairline,
    contentColor: Color = ClinicTheme.colors.textPrimary,
    content: @Composable RowScope.() -> Unit,
) {
    val c = ClinicTheme.colors
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(50),
        border = BorderStroke(1.2.dp, borderColor),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = c.surface,
            contentColor = contentColor,
            disabledContentColor = c.disabledText,
        ),
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
        modifier = modifier.height(height),
        content = content,
    )
}

@Composable
fun BrandMonogram(size: Dp = 44.dp, darkBackground: Boolean = true) {
    Canvas(modifier = Modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val bg = if (darkBackground) ForestPrimary else SurfaceWhite
        val mainStroke = if (darkBackground) SurfaceWhite else ForestPrimary
        val accentStroke = if (darkBackground) MintAccent else TealSecondary

        drawRoundRect(
            color = bg,
            cornerRadius = CornerRadius(w * 0.26f, w * 0.26f),
        )
        drawRoundRect(
            color = accentStroke.copy(alpha = 0.35f),
            topLeft = Offset(w * 0.07f, h * 0.07f),
            size = Size(w * 0.86f, h * 0.86f),
            cornerRadius = CornerRadius(w * 0.2f, w * 0.2f),
            style = Stroke(width = w * 0.025f),
        )

        val strokeWidth = w * 0.048f
        val px: (Float) -> Float = { x -> w * (0.5f + ((x - 32.6f) / 64f) * 1.02f) }
        val py: (Float) -> Float = { y -> h * (0.5f + ((y - 32.5f) / 64f) * 1.02f) }

        val sixPath = Path().apply {
            moveTo(px(23.2f), py(24.2f))
            cubicTo(px(21.8f), py(22.3f), px(19.8f), py(21.8f), px(18.0f), py(22.0f))
            cubicTo(px(14.2f), py(22.4f), px(12.5f), py(26.5f), px(12.5f), py(32.5f))
            lineTo(px(12.5f), py(37.5f))
            cubicTo(px(12.5f), py(41.2f), px(15.2f), py(44.0f), px(18.5f), py(44.0f))
            cubicTo(px(21.8f), py(44.0f), px(24.5f), py(41.2f), px(24.5f), py(37.5f))
            cubicTo(px(24.5f), py(33.8f), px(21.8f), py(31.0f), px(18.5f), py(31.0f))
            cubicTo(px(15.2f), py(31.0f), px(12.5f), py(33.8f), px(12.5f), py(37.5f))
        }
        drawPath(
            path = sixPath,
            color = mainStroke,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round),
        )

        val zeroPath = Path().apply {
            moveTo(px(34.0f), py(22.0f))
            cubicTo(px(37.3f), py(22.0f), px(40.0f), py(24.7f), px(40.0f), py(28.0f))
            lineTo(px(40.0f), py(38.0f))
            cubicTo(px(40.0f), py(41.3f), px(37.3f), py(44.0f), px(34.0f), py(44.0f))
            cubicTo(px(30.7f), py(44.0f), px(28.0f), py(41.3f), px(28.0f), py(38.0f))
            lineTo(px(28.0f), py(28.0f))
            cubicTo(px(28.0f), py(24.7f), px(30.7f), py(22.0f), px(34.0f), py(22.0f))
            close()
        }
        drawPath(
            path = zeroPath,
            color = mainStroke,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round),
        )

        val plusPath = Path().apply {
            moveTo(px(48.5f), py(20.3f))
            lineTo(px(48.5f), py(28.7f))
            moveTo(px(44.3f), py(24.5f))
            lineTo(px(52.7f), py(24.5f))
        }
        drawPath(
            path = plusPath,
            color = accentStroke,
            style = Stroke(width = strokeWidth * 0.94f, cap = StrokeCap.Round),
        )
    }
}
