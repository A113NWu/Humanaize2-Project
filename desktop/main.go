package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/egoist/mygo"
)

// defaultDashboard is the local Humanaize2 web dashboard.
const defaultDashboard = "http://127.0.0.1:8082/"

// waitUntilReachable polls url until it returns a 2xx or the timeout fires.
func waitUntilReachable(url string, timeout time.Duration) bool {
	deadline := time.Now().Add(timeout)
	client := &http.Client{Timeout: 2 * time.Second}
	for time.Now().Before(deadline) {
		resp, err := client.Get(url)
		if err == nil {
			resp.Body.Close()
			if resp.StatusCode < 500 {
				return true
			}
		}
		time.Sleep(400 * time.Millisecond)
	}
	return false
}

func main() {
	dashboardURL := defaultDashboard
	if len(os.Args) > 1 && os.Args[1] != "" {
		dashboardURL = os.Args[1]
	}
	// 0.0.0.0 is a listen address, not a connectable one: WebView2 would fail.
	dashboardURL = strings.Replace(dashboardURL, "//0.0.0.0", "//127.0.0.1", 1)

	mygo.App.WhenReady(func() {
		// 按主顯示器工作區自適應視窗大小（約 90% × 88%），小螢幕自動收窄。
		work := mygo.Screen.PrimaryDisplay().WorkArea
		width := int(float64(work.Width) * 0.9)
		height := int(float64(work.Height) * 0.88)
		if width < 900 {
			width = 900
		}
		if height < 600 {
			height = 600
		}
		if width > work.Width {
			width = work.Width
		}
		if height > work.Height {
			height = work.Height
		}

		win := mygo.NewWindow(mygo.WindowOptions{
			Title:     "Humanaize2",
			Width:     width,
			Height:    height,
			MinWidth:  860,
			MinHeight: 560,
			StateKey:  "humanaize2-main",
			// The page draws its own background, so keep the window plain.
			BackgroundColor: "#0b1218",
			URL:             dashboardURL,
		})

		// If the backend is still warming up, wait until it answers, then
		// (re)load the dashboard so the window never shows a blank error page.
		go func() {
			if waitUntilReachable(dashboardURL, 60*time.Second) {
				_ = win.Page().LoadURL(dashboardURL)
			} else {
				log.Printf("[WARN] dashboard not reachable within timeout: %s", dashboardURL)
			}
		}()
	})

	if err := mygo.App.Run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
