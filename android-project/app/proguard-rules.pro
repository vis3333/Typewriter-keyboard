-keep public class com.typecraft.ime.ime.TypeCraftInputMethodService { *; }
-keep public class com.typecraft.ime.ime.LifecycleInputMethodService { *; }
-keepclassmembers class * extends androidx.lifecycle.ViewModel {
    <init>(...);
}
