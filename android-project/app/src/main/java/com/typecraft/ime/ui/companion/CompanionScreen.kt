package com.typecraft.ime.ui.companion

import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.theme.KeyboardThemes

@Composable
fun CompanionScreen(viewModel: CompanionViewModel) {
    val context = LocalContext.current
    val settings by viewModel.settings.collectAsState()
    val status by viewModel.imeStatus.collectAsState()
    var testText by remember { mutableStateOf("Tap here to test your mechanical switches and keycap travel.") }

    val paperBg = Color(0xFFFBF9F3)
    val ink = Color(0xFF171717)
    val muted = Color(0xFF57534E)
    val crimson = Color(0xFFB92B27)
    val hairline = Color(0x18171717)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F2EE))
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        // Header
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = "TypeCraft IME",
                fontSize = 30.sp,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )
            Text(
                text = "Enable the keyboard, choose your switch acoustics, and test every keycap below.",
                fontSize = 14.sp,
                color = muted,
                lineHeight = 20.sp,
            )
        }

        // 1. 2-Step Setup Wizard
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color.White)
                .border(1.dp, hairline, RoundedCornerShape(16.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(
                text = "01. Setup Wizard",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )

            SetupStepRow(
                stepLabel = "Step 1 · Enable in System Settings",
                detail = if (status.isEnabled) "TypeCraft is enabled." else "Allow TypeCraft in Android Language & Input settings.",
                done = status.isEnabled,
                buttonLabel = if (status.isEnabled) "Enabled" else "Open Settings",
                crimson = crimson,
                ink = ink,
                muted = muted,
                onClick = {
                    val intent = Intent(Settings.ACTION_INPUT_METHOD_SETTINGS).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(intent)
                },
            )

            HorizontalDivider(color = hairline)

            SetupStepRow(
                stepLabel = "Step 2 · Switch active keyboard",
                detail = if (status.isSelected) "TypeCraft is your active input method." else "Pick TypeCraft Mechanical Keyboard from the selector.",
                done = status.isSelected,
                buttonLabel = if (status.isSelected) "Selected" else "Choose IME",
                crimson = crimson,
                ink = ink,
                muted = muted,
                onClick = {
                    val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                    imm.showInputMethodPicker()
                    viewModel.refreshImeStatus()
                },
            )
        }

        // 2. Vintage Paper Live Typewriter Playground
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(paperBg)
                .border(1.dp, Color(0x26403A30), RoundedCornerShape(16.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text(
                text = "02. Live Typewriter Playground",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )
            OutlinedTextField(
                value = testText,
                onValueChange = { testText = it },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(140.dp),
                textStyle = TextStyle(
                    fontFamily = FontFamily.Serif,
                    fontSize = 17.sp,
                    lineHeight = 25.sp,
                    color = ink,
                ),
                placeholder = { Text("Begin typing to hear your switches...") },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = crimson,
                    unfocusedBorderColor = hairline,
                    focusedContainerColor = Color.Transparent,
                    unfocusedContainerColor = Color.Transparent,
                ),
            )
        }

        // 3. Customization Studio
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color.White)
                .border(1.dp, hairline, RoundedCornerShape(16.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Text(
                text = "03. Customization Studio",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )

            // Themes
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Keycap Theme", fontSize = 13.sp, fontWeight = FontWeight.Medium, color = muted)
                KeyboardThemes.all.take(12).forEach { theme ->
                    val active = settings.skinId == theme.id
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) Color(0xFFF4F2EE) else Color.Transparent)
                            .border(
                                width = if (active) 1.5.dp else 1.dp,
                                color = if (active) crimson else hairline,
                                shape = RoundedCornerShape(12.dp),
                            )
                            .clickable { viewModel.setSkinId(theme.id) }
                            .padding(horizontal = 14.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column {
                            Text(theme.name, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = ink)
                            Text(theme.eraLabel, fontSize = 12.sp, color = muted)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(Modifier.size(16.dp).clip(CircleShape).background(theme.keyFace).border(1.dp, hairline, CircleShape))
                            Box(Modifier.size(16.dp).clip(CircleShape).background(theme.accentFace))
                        }
                    }
                }
            }

            HorizontalDivider(color = hairline)

            // Sound Profile
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Switch Sound Profile", fontSize = 13.sp, fontWeight = FontWeight.Medium, color = muted)
                SoundProfile.entries.forEach { profile ->
                    val active = settings.soundProfile == profile
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) Color(0xFFF4F2EE) else Color.Transparent)
                            .border(1.dp, if (active) ink else hairline, RoundedCornerShape(10.dp))
                            .clickable { viewModel.setSoundProfile(profile) }
                            .padding(horizontal = 14.dp, vertical = 11.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(profile.displayName, fontSize = 14.sp, color = ink, fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal)
                        if (active) {
                            Icon(Icons.Default.CheckCircle, contentDescription = null, tint = crimson, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }

            HorizontalDivider(color = hairline)

            // Toggles & Sliders
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Keystroke Audio", fontSize = 14.sp, color = ink)
                Switch(checked = settings.soundEnabled, onCheckedChange = viewModel::setSoundEnabled)
            }

            SliderRow(
                label = "Switch Volume",
                valueText = "${(settings.volume * 100).toInt()}%",
                value = settings.volume,
                range = 0f..1f,
                accent = crimson,
                onValueChange = viewModel::setVolume,
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Tactile Haptics", fontSize = 14.sp, color = ink)
                Switch(checked = settings.hapticEnabled, onCheckedChange = viewModel::setHapticEnabled)
            }

            SliderRow(
                label = "Haptic Strength",
                valueText = "${(settings.hapticStrength * 100).toInt()}%",
                value = settings.hapticStrength,
                range = 0f..1f,
                accent = crimson,
                onValueChange = viewModel::setHapticStrength,
            )

            SliderRow(
                label = "Key Height",
                valueText = "${settings.keyHeightDp} dp",
                value = settings.keyHeightDp.toFloat(),
                range = 42f..64f,
                accent = crimson,
                onValueChange = { viewModel.setKeyHeightDp(it.toInt()) },
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Floating Key Popup", fontSize = 14.sp, color = ink)
                Switch(checked = settings.showKeyPopup, onCheckedChange = viewModel::setShowKeyPopup)
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
                    Text("Top Bar Auto-Predictions", fontSize = 14.sp, color = ink)
                    Text(
                        "Show 3 offline Trie & bigram suggestions above the top row.",
                        fontSize = 11.sp,
                        color = muted,
                    )
                }
                Switch(checked = settings.showSuggestions, onCheckedChange = viewModel::setShowSuggestions)
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
                    Text("Collapse Top Toolbar", fontSize = 14.sp, color = ink)
                    Text(
                        "Start minimized to a slim 10.dp drag-handle pill.",
                        fontSize = 11.sp,
                        color = muted,
                    )
                }
                Switch(checked = settings.toolbarCollapsed, onCheckedChange = viewModel::setToolbarCollapsed)
            }
        }
    }
}

@Composable
private fun SetupStepRow(
    stepLabel: String,
    detail: String,
    done: Boolean,
    buttonLabel: String,
    crimson: Color,
    ink: Color,
    muted: Color,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
            Text(stepLabel, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = ink)
            Spacer(Modifier.height(2.dp))
            Text(detail, fontSize = 12.sp, color = muted, lineHeight = 16.sp)
        }
        Button(
            onClick = onClick,
            colors = ButtonDefaults.buttonColors(
                containerColor = if (done) Color(0xFF1F6E43) else crimson,
                contentColor = Color.White,
            ),
            shape = RoundedCornerShape(10.dp),
        ) {
            Text(buttonLabel, fontSize = 12.sp, maxLines = 1)
        }
    }
}

@Composable
private fun SliderRow(
    label: String,
    valueText: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    accent: Color,
    onValueChange: (Float) -> Unit,
) {
    Column {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(label, fontSize = 13.sp, color = Color(0xFF57534E))
            Text(valueText, fontSize = 13.sp, fontFamily = FontFamily.Monospace, color = Color(0xFF171717))
        }
        Slider(
            value = value,
            onValueChange = onValueChange,
            valueRange = range,
            colors = SliderDefaults.colors(
                thumbColor = Color(0xFF171717),
                activeTrackColor = accent,
            ),
        )
    }
}
