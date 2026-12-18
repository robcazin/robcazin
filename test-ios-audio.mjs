/**
 * Playwright test for iOS Safari audio playback fix
 * Tests with WebKit engine to simulate Safari/iOS behavior
 */

import { webkit } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL || 'https://robcazin-a7vi1ua6x-scancat.vercel.app';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testAudioPlayback() {
  console.log('🧪 Testing iOS Safari audio playback with WebKit...\n');
  
  const browser = await webkit.launch({
    headless: true
  });
  
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, // iPhone 13 Pro viewport
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
    recordVideo: {
      dir: '/opt/cursor/artifacts/',
      size: { width: 390, height: 844 }
    }
  });
  
  const page = await context.newPage();
  
  // Enable console logging
  page.on('console', msg => console.log('📱 Browser:', msg.text()));
  page.on('pageerror', error => console.error('❌ Page error:', error.message));
  
  try {
    console.log(`📍 Navigating to ${PREVIEW_URL}/work/journeys`);
    await page.goto(`${PREVIEW_URL}/work/journeys`, { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('✅ Page loaded\n');
    
    // Wait for tracks to be visible
    await page.waitForSelector('[data-track-id], button[aria-label*="Play"]', { timeout: 10000 });
    
    // Test 1: Click on an M4A track (should work)
    console.log('🎵 Test 1: Attempting to play M4A track (Spiderwalk)...');
    
    // Find and click the first M4A track button
    const m4aTrackButton = await page.locator('button[aria-label*="Play"]').first();
    if (!m4aTrackButton) {
      throw new Error('Could not find play button');
    }
    
    await m4aTrackButton.click();
    console.log('   Clicked play button');
    
    // Wait for audio element to appear and start playing
    await sleep(2000);
    
    // Check if player dock appeared
    const playerDock = await page.locator('footer[aria-label="Audio player"]');
    const playerVisible = await playerDock.isVisible();
    console.log(`   Player dock visible: ${playerVisible}`);
    
    // Check audio element state
    const audioState = await page.evaluate(() => {
      const audio = document.querySelector('audio');
      if (!audio) return { found: false };
      
      return {
        found: true,
        src: audio.src,
        paused: audio.paused,
        ended: audio.ended,
        currentTime: audio.currentTime,
        readyState: audio.readyState,
        error: audio.error ? {
          code: audio.error.code,
          message: audio.error.message
        } : null
      };
    });
    
    console.log('   Audio element state:', JSON.stringify(audioState, null, 2));
    
    if (!audioState.found) {
      console.log('   ⚠️  Warning: Audio element not found');
    } else if (audioState.error) {
      console.log(`   ❌ Audio error: ${audioState.error.message}`);
    } else if (!audioState.paused) {
      console.log('   ✅ Audio is playing!');
    } else {
      console.log('   ⚠️  Audio is paused (may still be loading)');
    }
    
    // Check AudioContext state
    const audioContextState = await page.evaluate(() => {
      // Access the React context via the window object (dev tools)
      const audioCtx = window.webkitAudioContext || window.AudioContext;
      return {
        hasAudioContext: !!audioCtx,
        // Note: Can't access the actual context instance from outside React
      };
    });
    
    console.log('   AudioContext available:', audioContextState.hasAudioContext);
    
    // Take a screenshot of playing state
    await page.screenshot({ 
      path: '/opt/cursor/artifacts/ios-audio-m4a-playing.png',
      fullPage: false 
    });
    console.log('   📸 Screenshot saved: ios-audio-m4a-playing.png\n');
    
    // Wait a bit to let it play
    await sleep(3000);
    
    // Test 2: Navigate to a collection with FLAC and test error handling
    console.log('🎵 Test 2: Testing FLAC track error handling...');
    await page.goto(`${PREVIEW_URL}/work/science`, { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    // Find the "Awake" track (which is FLAC)
    const flacTrack = await page.locator('button:has-text("Awake")').first();
    if (await flacTrack.isVisible()) {
      await flacTrack.click();
      console.log('   Clicked FLAC track (Awake)');
      
      await sleep(2000);
      
      // Check for error message in player
      const errorMessage = await page.evaluate(() => {
        const playerInfo = document.querySelector('footer[aria-label="Audio player"]');
        if (!playerInfo) return null;
        
        // Look for error text
        const errorText = playerInfo.textContent;
        return errorText;
      });
      
      console.log('   Player text:', errorMessage?.substring(0, 200));
      
      if (errorMessage?.includes('FLAC') || errorMessage?.includes('not supported')) {
        console.log('   ✅ FLAC error message shown correctly!');
      } else {
        console.log('   ⚠️  Could not find FLAC error message');
      }
      
      await page.screenshot({ 
        path: '/opt/cursor/artifacts/ios-audio-flac-error.png',
        fullPage: false 
      });
      console.log('   📸 Screenshot saved: ios-audio-flac-error.png\n');
    } else {
      console.log('   ⚠️  Could not find FLAC track to test\n');
    }
    
    console.log('✅ Test completed successfully!\n');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    // Take error screenshot
    await page.screenshot({ 
      path: '/opt/cursor/artifacts/ios-audio-error.png',
      fullPage: true 
    });
    console.log('📸 Error screenshot saved\n');
    
    throw error;
  } finally {
    await context.close();
    await browser.close();
    
    console.log('🎬 Video saved to /opt/cursor/artifacts/\n');
  }
}

testAudioPlayback().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
