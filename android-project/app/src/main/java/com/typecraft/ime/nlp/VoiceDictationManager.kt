package com.typecraft.ime.nlp

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer

enum class DictationTone {
    NATURAL,
    CASUAL,
    PROFESSIONAL,
    CONCISE,
}

class VoiceDictationManager(
    private val context: Context,
    private val onCleanedText: (String) -> Unit,
    private val onStateChange: (Boolean) -> Unit,
) {
    private var recognizer: SpeechRecognizer? = null

    fun startListening(tone: DictationTone = DictationTone.NATURAL, languageTag: String = "en-US") {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            onStateChange(false)
            return
        }
        stop()
        val speech = SpeechRecognizer.createSpeechRecognizer(context)
        recognizer = speech
        speech.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) = onStateChange(true)
            override fun onBeginningOfSpeech() = Unit
            override fun onRmsChanged(rmsdB: Float) = Unit
            override fun onBufferReceived(buffer: ByteArray?) = Unit
            override fun onEndOfSpeech() = onStateChange(false)
            override fun onError(error: Int) = onStateChange(false)
            override fun onPartialResults(partialResults: Bundle?) = Unit
            override fun onEvent(eventType: Int, params: Bundle?) = Unit

            override fun onResults(results: Bundle?) {
                onStateChange(false)
                val raw = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    ?.firstOrNull()
                    .orEmpty()
                val cleaned = cleanTranscript(raw, tone)
                if (cleaned.isNotEmpty()) {
                    onCleanedText(cleaned)
                }
            }
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, languageTag)
        }
        speech.startListening(intent)
    }

    fun stop() {
        recognizer?.stopListening()
        recognizer?.destroy()
        recognizer = null
        onStateChange(false)
    }

    companion object {
        fun cleanTranscript(raw: String, tone: DictationTone): String {
            var s = raw.trim()
            if (s.isEmpty()) return ""
            s = s.replace(Regex("\\b(um+|uh+|er+|ah+|you know|kind of like)\\b[,\\s]*", RegexOption.IGNORE_CASE), " ")
            s = s.replace(Regex("\\s+"), " ").trim()
            s = s.replace(Regex("\\bi\\b"), "I")
            s = s.replace(Regex("\\s+([.,!?;:])"), "$1")
            if (s.isNotEmpty()) {
                s = s.replaceFirstChar { it.uppercase() }
            }
            when (tone) {
                DictationTone.CASUAL -> s = s.removeSuffix(".")
                DictationTone.PROFESSIONAL -> if (!Regex("[.!?]$").containsMatchIn(s)) s += "."
                DictationTone.CONCISE -> {
                    s = s.replace(Regex("\\b(very|really|basically|actually)\\s+", RegexOption.IGNORE_CASE), "")
                    if (!Regex("[.!?]$").containsMatchIn(s)) s += "."
                }
                DictationTone.NATURAL -> if (!Regex("[.!?]$").containsMatchIn(s)) s += "."
            }
            return s.trim()
        }
    }
}
