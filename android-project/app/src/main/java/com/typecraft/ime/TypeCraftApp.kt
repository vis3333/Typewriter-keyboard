package com.typecraft.ime

import android.app.Application
import com.typecraft.ime.data.KeyboardPreferencesRepository

class TypeCraftApp : Application() {
    lateinit var preferencesRepository: KeyboardPreferencesRepository
        private set

    override fun onCreate() {
        super.onCreate()
        preferencesRepository = KeyboardPreferencesRepository(applicationContext)
    }
}
