# URL Verification App

Simple application that allows user to type any desirable URL which in turn is validated and checked for existence in the mock server.

## Implementation

- User typed URL is validated 
- On successful validation, the URL is check for existence in the mock server
- Valid URL when exists in the mock server, its type can be either Folder or File
- Throttle approach is used for limiting the calls to the mock server
