package com.webtoapp.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ZoomIn
import androidx.compose.material3.OutlinedTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.webtoapp.core.i18n.Strings
import com.webtoapp.ui.design.WtaAlertDialog
import com.webtoapp.ui.design.WtaChip

val PAGE_ZOOM_PRESETS: List<Int> = listOf(50, 67, 75, 80, 90, 100, 110, 125, 150)

internal val editableZoomRange = 25..500

internal fun customZoomPercent(text: String): Int? =
    text.takeIf { it.isNotEmpty() && it.all(Char::isDigit) }
        ?.toIntOrNull()?.takeIf { it in editableZoomRange }

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ZoomPresetsDialog(
    currentZoom: Int,
    onSelect: (Int) -> Unit,
    onDismiss: () -> Unit
) {
    val selected = if (currentZoom > 0) currentZoom else 100
    var entry by rememberSaveable(selected) { mutableStateOf(selected.toString()) }
    val percent = customZoomPercent(entry)
    WtaAlertDialog(
        onDismissRequest = onDismiss,
        icon = Icons.Outlined.ZoomIn,
        title = Strings.pageZoomLabel,
        content = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                FlowRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    PAGE_ZOOM_PRESETS.forEach { preset ->
                        WtaChip(
                            selected = preset == percent,
                            onClick = { onSelect(preset); onDismiss() },
                            label = "$preset%",
                            showSelectedCheck = false
                        )
                    }
                }
                OutlinedTextField(
                    value = entry,
                    onValueChange = { entry = it },
                    label = { Text("${Strings.customOption} (${editableZoomRange.first}–${editableZoomRange.last}%)") },
                    singleLine = true,
                    isError = entry.isNotEmpty() && percent == null,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth()
                )
                TextButton(onClick = { onSelect(0); onDismiss() }) {
                    Text(Strings.pageZoomReset)
                }
            }
        },
        confirmButton = {
            TextButton(enabled = percent != null, onClick = {
                percent?.let(onSelect)
                onDismiss()
            }) {
                Text(Strings.confirm)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(Strings.cancel) }
        }
    )
}
