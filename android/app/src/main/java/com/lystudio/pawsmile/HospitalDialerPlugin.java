package com.lystudio.pawsmile;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "HospitalDialer")
public class HospitalDialerPlugin extends Plugin {
    @PluginMethod
    public void openDialer(PluginCall call) {
        String number = call.getString("number");
        if (number == null || !number.matches("(?:02[0-9]{7,8}|0(?:3[1-3]|4[1-4]|5[1-5]|6[1-4]|10|70)[0-9]{7,8}|(?:15|16|18)[0-9]{6})")) {
            call.reject("Invalid phone number");
            return;
        }
        // ACTION_DIAL opens the system keypad with the number prefilled; no call permission.
        getActivity().runOnUiThread(() -> {
            try {
                getActivity().startActivity(new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", number, null)));
                call.resolve();
            } catch (ActivityNotFoundException | SecurityException e) {
                call.reject("Dialer unavailable");
            }
        });
    }
}
