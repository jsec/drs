package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"strings"
	"syscall"

	charmlog "charm.land/log/v2"

	"github.com/jsec/drs/internal/etl"
)

func main() {
	logger := slog.New(charmlog.New(os.Stderr))

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := run(ctx, logger, strings.Join(os.Args[1:], " ")); err != nil {
		logger.Error("command failed", "err", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, logger *slog.Logger, command string) error {
	databaseURL := os.Getenv("DATABASE_URL")
	githubToken := os.Getenv("GITHUB_TOKEN")

	if databaseURL == "" {
		return errors.New("DATABASE_URL is required")
	}

	switch command {
	case "load":
		return etl.Load(ctx, logger, databaseURL, githubToken)
	case "build":
		return etl.Build(ctx, logger)
	case "refresh":
		if err := etl.Load(ctx, logger, databaseURL, githubToken); err != nil {
			return err
		}

		return etl.Build(ctx, logger)
	default:
		return fmt.Errorf("unknown command %q, expected one of: load, build, refresh", command)
	}
}
