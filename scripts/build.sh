export NODE_ENV="production"
export VITE_APP_NAME="FieldTrek Pro"
export VITE_API_BASE_URL="https://api.jobtrekpro.com"
export VITE_GOOGLE_CLIENT_ID="27638132099-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com"

rm -rf dist
npm run build
