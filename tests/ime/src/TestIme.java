package com.lystudio.testime;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.inputmethodservice.InputMethodService;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.inputmethod.InputConnection;
import android.widget.FrameLayout;

/**
 * 실제 한글 키보드와 같은 방법(InputConnection)으로 글자를 조합하는 시험용 키보드.
 * am broadcast -a com.lystudio.testime.TYPE --es steps "c:C608,t:C608,f"
 * c=조합 중인 글자, t=확정, f=조합 끝내기. 글자는 UTF-16 16진수.
 */
public class TestIme extends InputMethodService {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final BroadcastReceiver receiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            long delay = 0;
            for (final String step : intent.getStringExtra("steps").split(",")) {
                handler.postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        type(step);
                    }
                }, delay);
                delay += 250;
            }
        }
    };

    private void type(String step) {
        InputConnection input = getCurrentInputConnection();
        Log.i("TestIme", step + " connected=" + (input != null));
        if (input == null) return;
        if (step.equals("f")) {
            input.finishComposingText();
            return;
        }
        String text = String.valueOf((char) Integer.parseInt(step.substring(2), 16));
        if (step.startsWith("c")) input.setComposingText(text, 1);
        else input.commitText(text, 1);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        IntentFilter filter = new IntentFilter("com.lystudio.testime.TYPE");
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(receiver, filter, Context.RECEIVER_EXPORTED);
        else registerReceiver(receiver, filter);
    }

    @Override
    public void onDestroy() {
        unregisterReceiver(receiver);
        super.onDestroy();
    }

    @Override
    public boolean onEvaluateFullscreenMode() {
        return false;
    }

    @Override
    public View onCreateInputView() {
        FrameLayout keyboard = new FrameLayout(this);
        View keys = new View(this);
        keys.setBackgroundColor(Color.LTGRAY);
        int height = (int) (280 * getResources().getDisplayMetrics().density);
        keyboard.addView(keys, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, height));
        return keyboard;
    }
}
