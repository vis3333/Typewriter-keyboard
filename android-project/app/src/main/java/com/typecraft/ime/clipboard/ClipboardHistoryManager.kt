package com.typecraft.ime.clipboard

import android.content.ClipboardManager
import android.content.Context
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.snapshots.SnapshotStateList
import com.typecraft.ime.model.ClipboardEntry

/**
 * Lightweight in-memory clipboard history manager for TypeCraft IME.
 * Tracks up to [MAX_ITEMS] (5) unique copied text snippets while the IME is active.
 */
class ClipboardHistoryManager(
    private val context: Context,
    private val isIncognito: () -> Boolean = { false },
) {
    private val systemClipboard =
        context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

    val items: SnapshotStateList<ClipboardEntry> = mutableStateListOf()

    private var seqId = 0L
    private var registered = false

    private val clipListener = ClipboardManager.OnPrimaryClipChangedListener {
        captureCurrentClip()
    }

    fun start() {
        if (registered) return
        systemClipboard.addPrimaryClipChangedListener(clipListener)
        registered = true
        captureCurrentClip()
    }

    fun stop() {
        if (!registered) return
        systemClipboard.removePrimaryClipChangedListener(clipListener)
        registered = false
    }

    fun captureCurrentClip() {
        if (isIncognito()) return
        val clip = systemClipboard.primaryClip ?: return
        if (clip.itemCount == 0) return
        val text = clip.getItemAt(0).coerceToText(context)?.toString()?.trim().orEmpty()
        if (text.isEmpty()) return
        addSnippet(text)
    }

    fun addSnippet(rawText: String) {
        val text = rawText.trim()
        if (text.isEmpty() || isIncognito()) return

        val existingIndex = items.indexOfFirst { it.text == text }
        if (existingIndex == 0) return
        if (existingIndex > 0) {
            val moved = items.removeAt(existingIndex)
            items.add(0, moved.copy(timestampMs = System.currentTimeMillis()))
            return
        }

        items.add(
            0,
            ClipboardEntry(
                id = ++seqId,
                text = text,
                timestampMs = System.currentTimeMillis(),
                pinned = false,
            ),
        )
        while (items.size > MAX_ITEMS) {
            val dropIndex = items.indexOfLast { !it.pinned }
            if (dropIndex >= 0) {
                items.removeAt(dropIndex)
            } else {
                break
            }
        }
    }

    fun togglePin(id: Long) {
        val idx = items.indexOfFirst { it.id == id }
        if (idx >= 0) {
            val item = items[idx]
            items[idx] = item.copy(pinned = !item.pinned)
        }
    }

    fun remove(id: Long) {
        items.removeAll { it.id == id }
    }

    fun clear() {
        items.clear()
    }

    fun clearUnpinned() {
        items.removeAll { !it.pinned }
    }

    companion object {
        const val MAX_ITEMS = 5
    }
}
