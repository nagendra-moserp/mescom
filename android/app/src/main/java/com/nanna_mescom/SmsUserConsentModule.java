package com.nanna_mescom;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Bundle;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.BaseActivityEventListener;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.google.android.gms.auth.api.phone.SmsRetriever;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Status;

public class SmsUserConsentModule extends ReactContextBaseJavaModule {
  private static final int SMS_CONSENT_REQUEST = 2901;
  private Promise pendingPromise;
  private BroadcastReceiver smsReceiver;

  private final ActivityEventListener activityEventListener = new BaseActivityEventListener() {
    @Override
    public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
      if (requestCode != SMS_CONSENT_REQUEST || pendingPromise == null) {
        return;
      }
      Promise promise = pendingPromise;
      pendingPromise = null;
      unregisterReceiverSafe();

      if (resultCode == Activity.RESULT_OK && data != null) {
        String message = data.getStringExtra(SmsRetriever.EXTRA_SMS_MESSAGE);
        promise.resolve(message != null ? message : "");
      } else {
        promise.reject("SMS_CONSENT_CANCELLED", "User cancelled SMS consent.");
      }
    }
  };

  public SmsUserConsentModule(ReactApplicationContext reactContext) {
    super(reactContext);
    reactContext.addActivityEventListener(activityEventListener);
  }

  @Override
  public String getName() {
    return "SmsUserConsent";
  }

  @ReactMethod
  public void requestSmsConsent(final Promise promise) {
    final Activity activity = getCurrentActivity();
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Current activity is null.");
      return;
    }

    stopSmsConsent();
    pendingPromise = promise;

    smsReceiver = new BroadcastReceiver() {
      @Override
      public void onReceive(Context context, Intent intent) {
        if (!SmsRetriever.SMS_RETRIEVED_ACTION.equals(intent.getAction())) {
          return;
        }
        Bundle extras = intent.getExtras();
        if (extras == null) {
          return;
        }
        Status status = (Status) extras.get(SmsRetriever.EXTRA_STATUS);
        if (status == null) {
          return;
        }
        switch (status.getStatusCode()) {
          case CommonStatusCodes.SUCCESS:
            Intent consentIntent = extras.getParcelable(SmsRetriever.EXTRA_CONSENT_INTENT);
            Activity current = getCurrentActivity();
            if (consentIntent != null && current != null) {
              try {
                current.startActivityForResult(consentIntent, SMS_CONSENT_REQUEST);
              } catch (Exception e) {
                rejectPending("SMS_CONSENT_START_FAILED", e.getMessage());
              }
            } else {
              rejectPending("SMS_CONSENT_INTENT_NULL", "Consent intent unavailable.");
            }
            break;
          case CommonStatusCodes.TIMEOUT:
            rejectPending("SMS_CONSENT_TIMEOUT", "SMS User Consent timed out.");
            break;
        }
      }
    };

    IntentFilter filter = new IntentFilter(SmsRetriever.SMS_RETRIEVED_ACTION);
    ReactApplicationContext ctx = getReactApplicationContext();
    if (Build.VERSION.SDK_INT >= 33) {
      ctx.registerReceiver(smsReceiver, filter, SmsRetriever.SEND_PERMISSION, null, Context.RECEIVER_EXPORTED);
    } else {
      ctx.registerReceiver(smsReceiver, filter, SmsRetriever.SEND_PERMISSION, null);
    }

    SmsRetriever.getClient(activity)
        .startSmsUserConsent(null)
        .addOnFailureListener(e -> rejectPending("SMS_CONSENT_ERROR", e.getMessage()));
  }

  @ReactMethod
  public void stopSmsConsent() {
    unregisterReceiverSafe();
    pendingPromise = null;
  }

  private void rejectPending(String code, String message) {
    unregisterReceiverSafe();
    if (pendingPromise != null) {
      Promise p = pendingPromise;
      pendingPromise = null;
      p.reject(code, message != null ? message : code);
    }
  }

  private void unregisterReceiverSafe() {
    if (smsReceiver != null) {
      try {
        getReactApplicationContext().unregisterReceiver(smsReceiver);
      } catch (Exception ignored) {
      }
      smsReceiver = null;
    }
  }

  @Override
  public void onCatalystInstanceDestroy() {
    super.onCatalystInstanceDestroy();
    stopSmsConsent();
  }
}
