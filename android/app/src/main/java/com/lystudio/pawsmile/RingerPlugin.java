package com.lystudio.pawsmile;

import android.content.Context;
import android.media.AudioManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** 기기가 무음·진동 모드인지 알려 준다. 권한이 필요 없고 아무것도 바꾸지 않는다. */
@CapacitorPlugin(name = "Ringer")
public class RingerPlugin extends Plugin {

    @PluginMethod
    public void isMuted(PluginCall call) {
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        JSObject result = new JSObject();
        result.put("muted", audio == null || audio.getRingerMode() != AudioManager.RINGER_MODE_NORMAL);
        call.resolve(result);
    }
}
