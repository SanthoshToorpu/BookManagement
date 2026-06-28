package utils

import (
	"encoding/json"
	"io"
	"net/http"
)

// ParseBody reads the body of an HTTP request and decodes the JSON payload into the target interface x.
func ParseBody(r *http.Request, x interface{}) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		return
	}
	_ = json.Unmarshal(body, x)
}
