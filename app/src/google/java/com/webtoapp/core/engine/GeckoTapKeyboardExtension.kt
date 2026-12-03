package com.webtoapp.core.engine

import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.WebExtension

internal object GeckoTapKeyboardExtension {
    fun prepare(runtime: GeckoRuntime, session: GeckoSession, isCurrent: () -> Boolean): GeckoResult<Boolean> =
        runtime.webExtensionController.ensureBuiltIn(
            "resource://android/assets/web_extensions/wta_tap_keyboard/", "wta-tap-keyboard@webtoapp"
        ).map { extension ->
            if (extension == null || !isCurrent()) return@map false
            val delegate = object : WebExtension.MessageDelegate {
                override fun onMessage(
                    nativeApp: String, message: Any, sender: WebExtension.MessageSender
                ): GeckoResult<Any> = GeckoResult.fromValue(
                    message == "enabled" && sender.session === session && isCurrent()
                )
            }
            session.webExtensionController.setMessageDelegate(extension, delegate, "wta_tap_keyboard")
            true
        }
}
