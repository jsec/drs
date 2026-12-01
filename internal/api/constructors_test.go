package api

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestGetConstructorSeasonHandler_InvalidYear(t *testing.T) {
	t.Parallel()

	app := &application{
		logger:  slog.New(slog.NewTextHandler(io.Discard, nil)),
		queries: stubQuerier{},
	}

	req := httptest.NewRequest(http.MethodGet, "/seasons/abc/constructors/lotus", nil)
	req.SetPathValue("year", "abc")
	req.SetPathValue("constructorID", "lotus")
	rec := httptest.NewRecorder()

	handle(app.logger, app.getConstructorSeasonHandler).ServeHTTP(rec, req)

	assert.Equal(t, http.StatusNotFound, rec.Code)
	assert.JSONEq(t, `{"error":"not found"}`, rec.Body.String())
}
