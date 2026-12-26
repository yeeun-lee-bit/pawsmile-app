package com.lystudio.pawsmile;

import android.Manifest;
import android.content.Context;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "NearbyLocation", permissions = {
    @Permission(alias = "location", strings = { Manifest.permission.ACCESS_COARSE_LOCATION })
})
public class NearbyLocationPlugin extends Plugin {
    @PluginMethod
    public void getCurrentPosition(PluginCall call) {
        if (getPermissionState("location") == PermissionState.GRANTED) locate(call);
        else requestPermissionForAlias("location", call, "locationCallback");
    }

    @PermissionCallback
    private void locationCallback(PluginCall call) {
        if (getPermissionState("location") == PermissionState.GRANTED) locate(call);
        else call.reject("Location permission denied", "PERMISSION_DENIED");
    }

    private void locate(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            LocationManager manager = (LocationManager)getContext().getSystemService(Context.LOCATION_SERVICE);
            if (manager == null) {
                call.reject("Location unavailable", "UNAVAILABLE");
                return;
            }
            Handler handler = new Handler(Looper.getMainLooper());
            class Request implements LocationListener {
                boolean done = false;
                final Runnable timeout = () -> finish(null, "TIMEOUT");
                void finish(Location location, String error) {
                    if (done) return;
                    done = true;
                    handler.removeCallbacks(timeout);
                    try { manager.removeUpdates(this); } catch (RuntimeException ignored) { }
                    if (location == null) { call.reject("Location unavailable", error); return; }
                    JSObject result = new JSObject();
                    result.put("latitude", location.getLatitude());
                    result.put("longitude", location.getLongitude());
                    call.resolve(result);
                }
                @Override public void onLocationChanged(Location location) { finish(location, null); }
                @Override public void onProviderEnabled(String provider) {}
                @Override public void onProviderDisabled(String provider) {}
                @Override public void onStatusChanged(String provider, int status, Bundle extras) {}
            }
            Request request = new Request();
            boolean registered = false;
            Location newest = null;
            try {
                for (String provider : manager.getProviders(true)) {
                    if (LocationManager.PASSIVE_PROVIDER.equals(provider)) continue;
                    try {
                        Location last = manager.getLastKnownLocation(provider);
                        if (last != null && SystemClock.elapsedRealtimeNanos() - last.getElapsedRealtimeNanos() < 120_000_000_000L &&
                              (newest == null || last.getElapsedRealtimeNanos() > newest.getElapsedRealtimeNanos())) newest = last;
                        manager.requestLocationUpdates(provider, 1000L, 0f, request, Looper.getMainLooper());
                        registered = true;
                    } catch (RuntimeException ignored) { }
                }
                if (newest != null) request.finish(newest, null);
                else if (!registered) request.finish(null, "LOCATION_DISABLED");
                else handler.postDelayed(request.timeout, 20000L);
            } catch (RuntimeException error) {
                request.finish(null, "UNAVAILABLE");
            }
        });
    }
}
