package com.webtoapp.ui.components

import com.google.common.truth.Truth.assertThat
import org.junit.Test

class CustomPageZoomTest {
    @Test fun acceptsIntermediatePercentagesAndEndpoints() {
        listOf(25, 76, 77, 100, 500).forEach { assertThat(customZoomPercent(it.toString())).isEqualTo(it) }
    }

    @Test fun rejectsInvalidOrOutOfRangeInput() {
        listOf("", "24", "501", "0", "-77", "77.5", "77%", "abc", "9999999999").forEach {
            assertThat(customZoomPercent(it)).isNull()
        }
    }
}
