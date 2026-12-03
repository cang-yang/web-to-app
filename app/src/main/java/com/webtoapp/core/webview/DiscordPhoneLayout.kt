package com.webtoapp.core.webview

import android.content.Context
import android.net.Uri

internal class DiscordPhoneLayout(context: Context) {
    private val script by lazy {
        context.assets.open("site_layouts/discord-phone.js").bufferedReader().use { it.readText() }
    }

    fun forPage(enabled: Boolean, url: String?): String? {
        if (!enabled || url == null) return null
        val uri = Uri.parse(url)
        if (uri.scheme != "https" || uri.host !in hosts) return null
        return script
    }

    private companion object {
        val hosts = setOf("discord.com", "canary.discord.com", "ptb.discord.com")
    }
}
