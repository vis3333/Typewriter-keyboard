package com.typecraft.ime.nlp

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer

enum class DictationTone {
    NATURAL,
    CASUAL,
    PROFESSIONAL,
    CONCISE,
}

sealed class VoiceCommandResult {
    data object StopListening : VoiceCommandResult()
    data object NewLine : VoiceCommandResult()
    data object NewParagraph : VoiceCommandResult()
    data object DeleteLastWord : VoiceCommandResult()
    data object ClearAll : VoiceCommandResult()
    data object Send : VoiceCommandResult()
    data class Text(val value: String) : VoiceCommandResult()
}

class VoiceDictationManager(
    private val context: Context,
    private val onCleanedText: (String) -> Unit,
    private val onStateChange: (Boolean) -> Unit,
    private val onPartialText: (String) -> Unit = {},
    private val onVoiceCommand: (VoiceCommandResult) -> Unit = {},
) {
    private var recognizer: SpeechRecognizer? = null
    private var isHandsFreeActive: Boolean = false
    private var currentTone: DictationTone = DictationTone.NATURAL
    private var currentLang: String = "en-US"
    private val handler = Handler(Looper.getMainLooper())

    fun startListening(
        tone: DictationTone = DictationTone.NATURAL,
        languageTag: String = "en-US",
        handsFree: Boolean = false,
    ) {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            isHandsFreeActive = false
            onStateChange(false)
            return
        }
        currentTone = tone
        currentLang = languageTag
        isHandsFreeActive = handsFree
        beginSession()
    }

    private fun beginSession() {
        handler.removeCallbacksAndMessages(null)
        recognizer?.destroy()
        recognizer = null

        val speech = SpeechRecognizer.createSpeechRecognizer(context)
        recognizer = speech
        speech.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) = onStateChange(true)
            override fun onBeginningOfSpeech() = Unit
            override fun onRmsChanged(rmsdB: Float) = Unit
            override fun onBufferReceived(buffer: ByteArray?) = Unit
            override fun onEndOfSpeech() {
                if (!isHandsFreeActive) onStateChange(false)
            }

            override fun onPartialResults(partialResults: Bundle?) {
                val partial = partialResults
                    ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    ?.firstOrNull()
                    .orEmpty()
                if (partial.isNotEmpty()) onPartialText(partial)
            }

            override fun onError(error: Int) {
                onPartialText("")
                if (isHandsFreeActive && error != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                    handler.postDelayed({ if (isHandsFreeActive) beginSession() }, 350L)
                } else {
                    isHandsFreeActive = false
                    onStateChange(false)
                }
            }

            override fun onEvent(eventType: Int, params: Bundle?) = Unit

            override fun onResults(results: Bundle?) {
                onPartialText("")
                val raw = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    ?.firstOrNull()
                    .orEmpty()
                val cmd = parseCommand(raw)
                when (cmd) {
                    VoiceCommandResult.StopListening -> {
                        stop()
                        onVoiceCommand(cmd)
                        return
                    }
                    is VoiceCommandResult.Text -> {
                        val cleaned = cleanTranscript(cmd.value, currentTone)
                        if (cleaned.isNotEmpty()) onCleanedText(cleaned)
                    }
                    else -> onVoiceCommand(cmd)
                }
                if (isHandsFreeActive) {
                    handler.postDelayed({ if (isHandsFreeActive) beginSession() }, 200L)
                } else {
                    onStateChange(false)
                }
            }
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, currentLang)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
        }
        speech.startListening(intent)
    }

    fun stop() {
        isHandsFreeActive = false
        handler.removeCallbacksAndMessages(null)
        recognizer?.stopListening()
        recognizer?.destroy()
        recognizer = null
        onPartialText("")
        onStateChange(false)
    }

    companion object {
        fun parseCommand(raw: String): VoiceCommandResult {
            val normalized = raw.trim().lowercase().replace(Regex("[.!?]+$"), "").trim()
            return when (normalized) {
                "stop listening", "stop dictation", "pause listening", "hands free off" ->
                    VoiceCommandResult.StopListening
                "new line", "next line" -> VoiceCommandResult.NewLine
                "new paragraph" -> VoiceCommandResult.NewParagraph
                "scratch that", "delete that", "delete last word", "undo that" ->
                    VoiceCommandResult.DeleteLastWord
                "clear all", "clear text" -> VoiceCommandResult.ClearAll
                "send message", "hit enter", "press enter" -> VoiceCommandResult.Send
                else -> VoiceCommandResult.Text(raw.trim())
            }
        }

        fun cleanTranscript(raw: String, tone: DictationTone): String {
            var s = raw.trim()
            if (s.isEmpty()) return ""
            s = s
                .replace(Regex("\\bnew paragraph\\b", RegexOption.IGNORE_CASE), "\n\n")
                .replace(Regex("\\b(new line|next line)\\b", RegexOption.IGNORE_CASE), "\n")
                .replace(Regex("\\b(full stop|period)\\b", RegexOption.IGNORE_CASE), ".")
                .replace(Regex("\\bcomma\\b", RegexOption.IGNORE_CASE), ",")
                .replace(Regex("\\bquestion mark\\b", RegexOption.IGNORE_CASE), "?")
                .replace(Regex("\\b(exclamation mark|exclamation point)\\b", RegexOption.IGNORE_CASE), "!")
                .replace(Regex("\\bsemicolon\\b", RegexOption.IGNORE_CASE), ";")
                .replace(Regex("\\bcolon\\b", RegexOption.IGNORE_CASE), ":")

            s = s.replace(Regex("\\b(um+|uh+|er+|ah+|you know|kind of like|i mean)\\b[,\\s]*", RegexOption.IGNORE_CASE), " ")
            s = s.replace(Regex("[ \\t]+"), " ").replace("\n ", "\n").replace(" \n", "\n").trim()
            s = s.replace(Regex("\\bi\\b"), "I")
            s = s.replace(Regex("\\bim\\b", RegexOption.IGNORE_CASE), "I'm")
            s = s.replace(Regex("\\bdont\\b", RegexOption.IGNORE_CASE), "don't")
            s = s.replace(Regex("\\bcant\\b", RegexOption.IGNORE_CASE), "can't")
            s = s.replace(Regex("\\bwont\\b", RegexOption.IGNORE_CASE), "won't")
            s = s.replace(Regex("\\s+([.,!?;:])"), "$1")
            s = Regex("(^|[.!?\\n]\\s*)([a-z])").replace(s) { m ->
                m.groupValues[1] + m.groupValues[2].uppercase()
            }
            when (tone) {
                DictationTone.CASUAL -> s = s.removeSuffix(".")
                DictationTone.PROFESSIONAL -> if (!Regex("[.!?\\n]$").containsMatchIn(s)) s += "."
                DictationTone.CONCISE -> {
                    s = s.replace(Regex("\\b(very|really|basically|actually)\\s+", RegexOption.IGNORE_CASE), "")
                    if (!Regex("[.!?\\n]$").containsMatchIn(s)) s += "."
                }
                DictationTone.NATURAL -> if (!Regex("[.!?\\n]$").containsMatchIn(s)) s += "."
            }
            return s.trim()
        }
    }
}
