package com.typecraft.ime.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.graphics.Color
import androidx.core.content.ContextCompat
import com.typecraft.ime.ui.companion.CompanionScreen
import com.typecraft.ime.ui.companion.CompanionViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: CompanionViewModel by viewModels()

    private val requestMicPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        val msg = if (granted) {
            "Microphone allowed! Voice & Hands-Free typing are ready."
        } else {
            "Microphone permission is needed for Speak to Type."
        }
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        maybeRequestMic(intent)

        setContent {
            MaterialTheme {
                Surface(color = Color(0xFFF4F2EE)) {
                    CompanionScreen(
                        viewModel = viewModel,
                        onRequestMicPermission = { ensureMicPermission() },
                    )
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        maybeRequestMic(intent)
    }

    override fun onResume() {
        super.onResume()
        viewModel.refreshImeStatus()
    }

    private fun maybeRequestMic(intent: Intent?) {
        if (intent?.getBooleanExtra(EXTRA_REQUEST_MIC, false) == true) {
            ensureMicPermission()
        }
    }

    private fun ensureMicPermission() {
        val granted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO,
        ) == PackageManager.PERMISSION_GRANTED
        if (granted) {
            Toast.makeText(this, "Microphone is already enabled!", Toast.LENGTH_SHORT).show()
        } else {
            requestMicPermission.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    companion object {
        const val EXTRA_REQUEST_MIC = "request_mic_permission"
    }
}
