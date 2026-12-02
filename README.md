# FS050W SMS Center

**English** · [日本語](README.ja.md) · [繁體中文](README.zh-TW.md)

Read, send, and delete SMS messages in the stock web interface of an FS050W running firmware **V2.1.0**. After the module has been installed, a browser on the router's Wi-Fi is enough. The interface is in Traditional Chinese.

**Before you begin:** This guide assumes the SMS Center is already set up on stock V2.1.0. You need to be on the router’s local Wi-Fi and able to sign in to its management page. If SMS Center is missing, setup is outside the scope of this guide.

## Use SMS Center

1. Connect to the FS050W's Wi-Fi and open the router's local management page.
2. Sign in and choose **首頁 → 簡訊中心** (Home → SMS Center). On a phone, open the navigation menu first.
3. Choose **SIM 卡** (SIM card) or **設備** (device storage) to view messages in that location.

| Action | What to expect |
| --- | --- |
| Read | View messages from either storage location, including GSM-7 and UCS-2 text returned by the firmware. |
| Send | Taiwanese mobile numbers only; the `+886` form is accepted. The message must contain **1–40 ASCII letters, digits, or spaces**. This limit does not apply to received text. |
| Delete | Select a single message and confirm. The module checks that the storage slot still contains the selected message before deleting it. On device storage, Delete is disabled if the device does not support deleting an individual message. |

The management page uses HTTP. Enter your password and read messages only on a trusted local network. The module does not support RCS.

## Compatibility and verification

- Only stock firmware **V2.1.0** was checked. There is no claim of compatibility with other revisions, and this guide covers use after setup, not installation.
- If the message count or list returns `109`, the SMS service may not be running. Send error `610` alone does not identify a carrier or modem problem.
- Previous device testing confirmed two-way SMS and deletion of one selected test message from SIM storage. Deleting a real device-stored message, recovery after complete power loss, other carriers, and a second physical router's full setup remain unverified.
