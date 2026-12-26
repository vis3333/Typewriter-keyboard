package com.typecraft.ime.data

import android.content.ClipDescription
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.net.Uri
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputConnection
import androidx.core.content.FileProvider
import androidx.core.view.inputmethod.EditorInfoCompat
import androidx.core.view.inputmethod.InputConnectionCompat
import androidx.core.view.inputmethod.InputContentInfoCompat
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

enum class MediaKind {
    GIF,
    STICKER,
}

data class MediaStickerItem(
    val id: String,
    val kind: MediaKind,
    val title: String,
    val emoji: String,
    val caption: String,
    val tags: String,
    val bgHex: Long,
    val accentHex: Long,
    val pack: String = "General",
    val localFilePath: String? = null,
    val isCustom: Boolean = false,
)

object MediaCatalog {

    val quickTags: List<String> = listOf(
        "reactions", "happy", "love", "funny", "party", "sad", "thanks", "yes", "no", "india", "coffee", "work", "sleep",
    )

    private val synonymMap: Map<String, List<String>> = mapOf(
        "reactions" to listOf("funny", "wow", "ok", "clap", "yes", "no", "cool", "facepalm"),
        "happy" to listOf("smile", "dance", "party", "yay", "star", "good", "vibe", "rainbow"),
        "good morning" to listOf("morning", "coffee", "chai", "tea", "sun", "hi"),
        "morning" to listOf("coffee", "chai", "tea", "hi", "hello"),
        "good night" to listOf("sleep", "night", "tired", "bye"),
        "happy birthday" to listOf("birthday", "party", "gift", "celebrate"),
        "thank you" to listOf("thanks", "namaste", "clap", "respect", "sparkle"),
        "miss you" to listOf("miss", "love", "hug", "heart"),
        "love you" to listOf("love", "heart", "hug", "cute"),
        "well done" to listOf("clap", "bravo", "win", "star", "thumbs", "good"),
        "thumbs up" to listOf("ok", "good", "yes", "nice", "like"),
        "mind blown" to listOf("wow", "shock", "crazy", "mindblown"),
        "on my way" to listOf("omw", "ride", "late", "go"),
        "cheers" to listOf("party", "celebrate", "yay", "win"),
        "congrats" to listOf("party", "celebrate", "clap", "win", "star"),
        "lol" to listOf("funny", "laugh", "rofl", "cry"),
        "rofl" to listOf("funny", "laugh", "lol"),
        "omg" to listOf("wow", "shock", "facepalm"),
        "bye" to listOf("wave", "sleep", "night"),
        "work" to listOf("type", "coding", "keyboard", "coffee", "note"),
        "hungry" to listOf("food", "biryani", "pizza"),
        "tea" to listOf("chai", "coffee", "morning"),
        "chai" to listOf("tea", "coffee", "india", "morning"),
    )

    val builtinGifs: List<MediaStickerItem> = listOf(
        MediaStickerItem("gif_rofl", MediaKind.GIF, "Can't Stop Laughing", "🤣", "HAHA!", "funny laugh lol rofl comedy", 0xFFFEF3C7, 0xFFD97706),
        MediaStickerItem("gif_fire", MediaKind.GIF, "Pure Fire", "🔥", "LIT", "fire hot awesome lit wow", 0xFFFEE2E2, 0xFFDC2626),
        MediaStickerItem("gif_party", MediaKind.GIF, "Party Time", "🎉", "WOO!", "party celebrate birthday yay congrats", 0xFFF3E8FF, 0xFF7C3AED),
        MediaStickerItem("gif_love", MediaKind.GIF, "Sending Love", "🥰", "LOVE U", "love heart cute crush miss", 0xFFFCE7F3, 0xFFDB2777),
        MediaStickerItem("gif_mindblown", MediaKind.GIF, "Mind Blown", "🤯", "WHOA!", "wow shock mindblown crazy", 0xFFE0F2FE, 0xFF0284C7),
        MediaStickerItem("gif_clap", MediaKind.GIF, "Slow Clap", "👏", "BRAVO", "clap bravo thanks respect gg", 0xFFDCFCE7, 0xFF16A34A),
        MediaStickerItem("gif_cry", MediaKind.GIF, "Tears of Joy", "😭", "DEAD", "funny cry sad emotional lol", 0xFFDBEAFE, 0xFF2563EB),
        MediaStickerItem("gif_namaste", MediaKind.GIF, "Namaste India", "🙏", "NAMASTE", "india namaste hi hello thanks respect", 0xFFFFEDD5, 0xFFEA580C),
        MediaStickerItem("gif_chai", MediaKind.GIF, "Chai Break", "☕", "CHAI TIME", "coffee chai tea india morning break", 0xFFFEF9C3, 0xFF92400E),
        MediaStickerItem("gif_yes", MediaKind.GIF, "Big Yes", "✅", "YES!!", "yes ok agree done good", 0xFFD1FAE5, 0xFF059669),
        MediaStickerItem("gif_no", MediaKind.GIF, "Nope", "🙅", "NOPE", "no nope stop nah funny", 0xFFFFE4E6, 0xFFE11D48),
        MediaStickerItem("gif_cool", MediaKind.GIF, "Too Cool", "😎", "COOL", "cool swag chill boss ok", 0xFFE0E7FF, 0xFF4F46E5),
        MediaStickerItem("gif_dance", MediaKind.GIF, "Happy Dance", "💃", "VIBE", "dance party music happy vibe", 0xFFFAE8FF, 0xFFC026D3),
        MediaStickerItem("gif_sorry", MediaKind.GIF, "My Bad", "😅", "SORRY!", "sorry oops late funny awkward", 0xFFFEF3C7, 0xFFCA8A04),
        MediaStickerItem("gif_think", MediaKind.GIF, "Hmm Thinking", "🤔", "HMMM", "think hmm question wait idea", 0xFFF1F5F9, 0xFF475569),
        MediaStickerItem("gif_typing", MediaKind.GIF, "Clack Clack", "⌨️", "TYPING...", "type work coding keyboard coffee fast", 0xFFF5F5F4, 0xFFB92B27),
        MediaStickerItem("gif_wave", MediaKind.GIF, "Hello There", "👋", "HIYA!", "hi hello hey welcome bye", 0xFFECFEFF, 0xFF0891B2),
        MediaStickerItem("gif_rocket", MediaKind.GIF, "Let's Go", "🚀", "SHIP IT", "go rocket wow launch win party", 0xFFEDE9FE, 0xFF6D28D9),
        MediaStickerItem("gif_heart_eyes", MediaKind.GIF, "Obsessed", "😍", "AMAZING", "love wow pretty food cute", 0xFFFFE4E6, 0xFFBE123C),
        MediaStickerItem("gif_sleep", MediaKind.GIF, "Good Night", "😴", "ZZZ...", "sleep night tired bye", 0xFFE0E7FF, 0xFF3730A3),
        MediaStickerItem("gif_india", MediaKind.GIF, "Jai Hind", "🇮🇳", "INDIA!", "india cricket proud win party", 0xFFFFEDD5, 0xFF15803D),
        MediaStickerItem("gif_facepalm", MediaKind.GIF, "Facepalm", "🤦", "OH NO", "facepalm funny fail omg smh", 0xFFFEE2E2, 0xFF991B1B),
        MediaStickerItem("gif_star", MediaKind.GIF, "Superstar", "🤩", "STAR!", "star wow amazing thanks fan", 0xFFFEF9C3, 0xFFB45309),
        MediaStickerItem("gif_hugs", MediaKind.GIF, "Big Hug", "🤗", "HUGS", "hug love care miss sweet", 0xFFFCE7F3, 0xFF9D174D),
    )

    val builtinStickers: List<MediaStickerItem> = listOf(
        MediaStickerItem("stk_ok", MediaKind.STICKER, "OK Hand", "👌", "OK!", "ok nice yes good", 0xFFFEF9C3, 0xFFCA8A04, "Reactions"),
        MediaStickerItem("stk_thumbs", MediaKind.STICKER, "Thumbs Up", "👍", "NICE", "ok good yes thanks like", 0xFFDCFCE7, 0xFF15803D, "Reactions"),
        MediaStickerItem("stk_heart", MediaKind.STICKER, "Sparkle Heart", "💖", "LOVE", "love heart sweet cute", 0xFFFCE7F3, 0xFFDB2777, "Mood"),
        MediaStickerItem("stk_100", MediaKind.STICKER, "100 Percent", "💯", "FACTS", "wow facts fire agree true", 0xFFFEE2E2, 0xFFDC2626, "Reactions"),
        MediaStickerItem("stk_namaste", MediaKind.STICKER, "Namaste", "🙏", "SHUKRIYA", "india thanks namaste hi please", 0xFFFFEDD5, 0xFFEA580C, "Desi Vibes"),
        MediaStickerItem("stk_chai", MediaKind.STICKER, "Cutting Chai", "☕", "CHAI?", "coffee chai tea india hi", 0xFFFEF3C7, 0xFF92400E, "Desi Vibes"),
        MediaStickerItem("stk_biryani", MediaKind.STICKER, "Biryani Time", "🍛", "HUNGRY", "food india biryani dinner yum", 0xFFFFEDD5, 0xFFC2410C, "Desi Vibes"),
        MediaStickerItem("stk_cricket", MediaKind.STICKER, "Sixer!", "🏏", "SIX!", "india cricket win party wow", 0xFFE0F2FE, 0xFF0369A1, "Desi Vibes"),
        MediaStickerItem("stk_diya", MediaKind.STICKER, "Festive Diya", "🪔", "BLESSED", "india diwali party love festive", 0xFFFEF3C7, 0xFFD97706, "Desi Vibes"),
        MediaStickerItem("stk_lol", MediaKind.STICKER, "LOL", "😂", "LOL", "funny laugh lol joke", 0xFFFEF9C3, 0xFFA16207, "Reactions"),
        MediaStickerItem("stk_crown", MediaKind.STICKER, "Legend", "👑", "KING", "cool boss wow win party", 0xFFF3E8FF, 0xFF7E22CE, "Mood"),
        MediaStickerItem("stk_coffee", MediaKind.STICKER, "Need Coffee", "🧋", "SIP", "coffee morning tired drink", 0xFFF5F5F4, 0xFF78350F, "Daily"),
        MediaStickerItem("stk_pizza", MediaKind.STICKER, "Pizza Night", "🍕", "SLICE", "food party hungry yum", 0xFFFEE2E2, 0xFFB91C1C, "Daily"),
        MediaStickerItem("stk_cat", MediaKind.STICKER, "Happy Cat", "😺", "MEOW", "cute cat hi funny love", 0xFFECFDF5, 0xFF047857, "Mood"),
        MediaStickerItem("stk_ghost", MediaKind.STICKER, "Boo!", "👻", "BOO!", "funny hi cute spooky", 0xFFEEF2FF, 0xFF4338CA, "Mood"),
        MediaStickerItem("stk_muscle", MediaKind.STICKER, "You Got This", "💪", "STRONG", "gym power ok yes hype", 0xFFDBEAFE, 0xFF1D4ED8, "Reactions"),
        MediaStickerItem("stk_rainbow", MediaKind.STICKER, "Good Vibes", "🌈", "VIBES", "happy love hi peace", 0xFFF0FDF4, 0xFF16A34A, "Mood"),
        MediaStickerItem("stk_sparkle", MediaKind.STICKER, "Fabulous", "✨", "SHINE", "wow thanks love magic", 0xFFFEFCE8, 0xFFCA8A04, "Mood"),
        MediaStickerItem("stk_omw", MediaKind.STICKER, "OMW", "🛵", "OMW!", "hi late omw india ride", 0xFFE0F2FE, 0xFF0284C7, "Daily"),
        MediaStickerItem("stk_gift", MediaKind.STICKER, "Surprise", "🎁", "FOR U", "party birthday gift thanks love", 0xFFFAE8FF, 0xFFA21CAF, "Daily"),
        MediaStickerItem("stk_music", MediaKind.STICKER, "Jamming", "🎧", "MUSIC", "music chill cool party", 0xFFF1F5F9, 0xFF334155, "Daily"),
        MediaStickerItem("stk_typewriter", MediaKind.STICKER, "Click Clack", "🖨️", "CLACK", "typecraft vintage keyboard coffee", 0xFFF5F0E6, 0xFFB92B27, "TypeCraft"),
        MediaStickerItem("stk_quill", MediaKind.STICKER, "Note It", "🖋️", "NOTED", "ok thanks note typecraft", 0xFFFAF7F0, 0xFF1D1B18, "TypeCraft"),
        MediaStickerItem("stk_salute", MediaKind.STICKER, "Respect", "🫡", "BOSS", "ok yes thanks respect hi", 0xFFECFDF5, 0xFF0F766E, "Reactions"),
    )

    fun parseCustom(serialized: String): List<MediaStickerItem> {
        if (serialized.isBlank()) return emptyList()
        return serialized.split("\n").mapNotNull { line ->
            val parts = line.split("\t")
            if (parts.size < 8) return@mapNotNull null
            val kind = runCatching { MediaKind.valueOf(parts[1]) }.getOrNull() ?: return@mapNotNull null
            val localPath = parts.getOrNull(8)?.takeIf { it.isNotBlank() }
            MediaStickerItem(
                id = parts[0],
                kind = kind,
                title = parts[2],
                emoji = parts[3],
                caption = parts[4],
                tags = parts[5],
                bgHex = parts[6].toLongOrNull() ?: 0xFFF5F0E6,
                accentHex = parts[7].toLongOrNull() ?: 0xFFB92B27,
                pack = "Custom",
                localFilePath = localPath,
                isCustom = true,
            )
        }
    }

    fun serializeCustom(items: List<MediaStickerItem>): String {
        return items.take(40).joinToString("\n") { item ->
            fun clean(v: String): String = v.replace("\t", " ").replace("\n", " ").trim()
            listOf(
                clean(item.id),
                item.kind.name,
                clean(item.title),
                clean(item.emoji),
                clean(item.caption),
                clean(item.tags),
                item.bgHex.toString(),
                item.accentHex.toString(),
                clean(item.localFilePath.orEmpty()),
            ).joinToString("\t")
        }
    }

    fun allWithCustom(serialized: String, kind: MediaKind): List<MediaStickerItem> {
        val custom = parseCustom(serialized).filter { it.kind == kind }
        val base = if (kind == MediaKind.GIF) builtinGifs else builtinStickers
        return custom + base
    }

    fun search(items: List<MediaStickerItem>, query: String): List<MediaStickerItem> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return items
        val expanded = LinkedHashSet<String>()
        expanded.add(q)
        synonymMap[q]?.let { expanded.addAll(it) }
        q.split(Regex("\\s+")).filter { it.length >= 2 }.forEach { word ->
            expanded.add(word)
            synonymMap[word]?.let { expanded.addAll(it) }
        }
        return items.filter { item ->
            val titleL = item.title.lowercase()
            val captionL = item.caption.lowercase()
            val tagsL = item.tags.lowercase()
            val packL = item.pack.lowercase()
            expanded.any { term ->
                titleL.contains(term) ||
                    captionL.contains(term) ||
                    tagsL.contains(term) ||
                    packL.contains(term) ||
                    item.emoji.contains(term)
            }
        }
    }

    fun recentItems(items: List<MediaStickerItem>, recentIdsCsv: String): List<MediaStickerItem> {
        if (recentIdsCsv.isBlank()) return emptyList()
        val byId = items.associateBy { it.id }
        return recentIdsCsv.split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .mapNotNull { byId[it] }
    }

    /**
     * Safely copies a user-picked image/GIF into app-internal filesDir/custom_media/
     * with a generated UUID filename and 3 MB cap.
     */
    fun copyPickedMediaToInternal(
        context: Context,
        uri: Uri,
        title: String,
        tags: String,
        kind: MediaKind,
    ): MediaStickerItem? {
        val mime = context.contentResolver.getType(uri)?.lowercase().orEmpty()
        val ext = when {
            mime.contains("gif") -> "gif"
            mime.contains("webp") -> "webp"
            mime.contains("png") -> "png"
            mime.contains("jpeg") || mime.contains("jpg") -> "jpg"
            else -> return null
        }
        val dir = File(context.filesDir, "custom_media").apply { mkdirs() }
        val dest = File(dir, "media_${UUID.randomUUID()}.$ext")
        return runCatching {
            val input = context.contentResolver.openInputStream(uri) ?: return null
            input.use { stream ->
                FileOutputStream(dest).use { out ->
                    val buffer = ByteArray(8192)
                    var total = 0L
                    while (true) {
                        val read = stream.read(buffer)
                        if (read <= 0) break
                        total += read
                        if (total > 3_145_728L) {
                            dest.delete()
                            return null
                        }
                        out.write(buffer, 0, read)
                    }
                }
            }
            val cleanTitle = title.trim().ifEmpty { if (kind == MediaKind.GIF) "My GIF" else "My Sticker" }
            val resolvedKind = if (ext == "gif") MediaKind.GIF else kind
            MediaStickerItem(
                id = "custom_${System.currentTimeMillis()}",
                kind = resolvedKind,
                title = cleanTitle.take(28),
                emoji = if (resolvedKind == MediaKind.GIF) "🎞️" else "✨",
                caption = cleanTitle.take(12).uppercase(),
                tags = tags.trim().lowercase().ifEmpty { cleanTitle.lowercase() },
                bgHex = 0xFFF4F2EE,
                accentHex = 0xFFB92B27,
                pack = "Custom",
                localFilePath = dest.absolutePath,
                isCustom = true,
            )
        }.getOrNull()
    }

    /**
     * Renders a crisp shareable 384x384 PNG sticker card in cacheDir/shared_media/
     * for apps that support Android Rich Content (InputConnectionCompat.commitContent).
     */
    private fun ensureShareableMediaFile(context: Context, item: MediaStickerItem): Pair<File, String>? {
        val localPath = item.localFilePath
        if (!localPath.isNullOrBlank()) {
            val file = File(localPath)
            val customRoot = File(context.filesDir, "custom_media").canonicalPath + File.separator
            if (file.exists() && file.canonicalPath.startsWith(customRoot)) {
                val mime = when (file.extension.lowercase()) {
                    "gif" -> "image/gif"
                    "webp" -> "image/webp"
                    "jpg", "jpeg" -> "image/jpeg"
                    else -> "image/png"
                }
                return file to mime
            }
        }

        val outDir = File(context.cacheDir, "shared_media").apply { mkdirs() }
        val safeName = item.id.replace(Regex("[^a-zA-Z0-9_-]"), "_").take(40)
        val outFile = File(outDir, "tc_$safeName.png")
        if (!outFile.exists()) {
            val size = 384
            val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = item.bgHex.toInt()
            }
            val rect = RectF(16f, 16f, size - 16f, size - 16f)
            canvas.drawRoundRect(rect, 56f, 56f, bgPaint)

            val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                style = Paint.Style.STROKE
                strokeWidth = 10f
            }
            canvas.drawRoundRect(rect, 56f, 56f, strokePaint)

            val emojiPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                textAlign = Paint.Align.CENTER
                textSize = 160f
            }
            canvas.drawText(item.emoji, size / 2f, size * 0.56f, emojiPaint)

            val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = item.accentHex.toInt()
                textAlign = Paint.Align.CENTER
                textSize = 44f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText(item.caption.take(12), size / 2f, size * 0.80f, textPaint)

            FileOutputStream(outFile).use { fos ->
                bmp.compress(Bitmap.CompressFormat.PNG, 92, fos)
            }
            bmp.recycle()
        }
        return outFile to "image/png"
    }

    /**
     * Commits a GIF or sticker using Android's Rich Content API when accepted by the editor;
     * falls back cleanly to a readable label if the target input only accepts plain text.
     */
    fun commitMediaToEditor(
        context: Context,
        ic: InputConnection,
        editorInfo: EditorInfo?,
        item: MediaStickerItem,
    ): Boolean {
        val supportedMimes = if (editorInfo != null) {
            EditorInfoCompat.getContentMimeTypes(editorInfo)
        } else {
            emptyArray()
        }
        val mediaPair = runCatching { ensureShareableMediaFile(context, item) }.getOrNull()
        if (mediaPair != null && supportedMimes.isNotEmpty()) {
            val (file, mime) = mediaPair
            val acceptsMime = supportedMimes.any { pattern ->
                pattern == "*/*" ||
                    pattern.equals(mime, ignoreCase = true) ||
                    (pattern.equals("image/*", ignoreCase = true) && mime.startsWith("image/"))
            }
            if (acceptsMime) {
                val committed = runCatching {
                    val uri = FileProvider.getUriForFile(
                        context,
                        "${context.packageName}.fileprovider",
                        file,
                    )
                    val description = ClipDescription(item.title, arrayOf(mime))
                    val info = InputContentInfoCompat(uri, description, null)
                    InputConnectionCompat.commitContent(
                        ic,
                        editorInfo!!,
                        info,
                        InputConnectionCompat.INPUT_CONTENT_GRANT_READ_URI_PERMISSION,
                        null,
                    )
                }.getOrDefault(false)
                if (committed) return true
            }
        }
        val tag = if (item.kind == MediaKind.GIF) "GIF" else "Sticker"
        ic.commitText("${item.emoji} [$tag: ${item.title}] ", 1)
        return false
    }
}
