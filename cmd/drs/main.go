package main

import (
	"cmp"
	"context"
	"errors"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	charmlog "charm.land/log/v2"
)

func main() {
	appEnv := os.Getenv("APP_ENV")
	logger := setupLogger(appEnv)

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := run(ctx, logger, appEnv); err != nil {
		logger.Error("server failed", "err", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, logger *slog.Logger, appEnv string) error {
	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		return errors.New("DATABASE_URL is required")
	}

	return serve(ctx, logger, databaseURL, cmp.Or(os.Getenv("PORT"), "3000"), appEnv)
}

func setupLogger(appEnv string) *slog.Logger {
	switch appEnv {
	case "", "dev":
		return slog.New(charmlog.New(os.Stderr))
	default:
		return slog.New(slog.NewJSONHandler(os.Stdout, nil))
	}
}
