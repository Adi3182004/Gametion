import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import Phaser from 'phaser';

const PhaserGame = forwardRef(({ caseData, sessionData, onCheckpoint, onEvent, onFinish }, ref) => {
    const gameContainerRef = useRef(null);
    const gameRef = useRef(null);
    const isPausedRef = useRef(false);
    const telemetryRef = useRef({
        total_distance: 0,
        backward_distance: 0,
        jumps: 0,
        falls: 0,
        collisions: 0,
        idle_ms: 0,
        total_play_ms: 0,
        last_x: 0,
        curiosity_score: 0.5,
        empathy_score: 0.5,
        aggression_score: 0.1,
        avoidance_score: 0.1,
        stability_score: 1.0
    });

    useImperativeHandle(ref, () => ({
        resume: () => {
            isPausedRef.current = false;
        },
        pause: () => {
            isPausedRef.current = true;
        },
        getTelemetry: () => {
            return telemetryRef.current;
        }
    }));

    useEffect(() => {
        if (!gameContainerRef.current) return;
        if (!caseData || !caseData.story) return;

        const config = {
            type: Phaser.AUTO,
            width: gameContainerRef.current.offsetWidth || window.innerWidth,
            height: gameContainerRef.current.offsetHeight || window.innerHeight,
            parent: gameContainerRef.current,
            pixelArt: false,
            antialias: true,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 1200 },
                    debug: false
                }
            },
            scene: {
                preload: preload,
                create: create,
                update: update
            },
            backgroundColor: '#020617',
        };

        const game = new Phaser.Game(config);
        gameRef.current = game;

        function preload() {
            this.load.image('sky', 'https://labs.phaser.io/assets/skies/space3.png');
            this.load.image('ground', 'https://labs.phaser.io/assets/sprites/platform.png');
            this.load.image('particle', 'https://labs.phaser.io/assets/particles/blue.png');
            this.load.spritesheet('player', 'https://labs.phaser.io/assets/sprites/dude.png', { frameWidth: 32, frameHeight: 48 });
            this.load.spritesheet('npc_base', 'https://labs.phaser.io/assets/sprites/dude.png', { frameWidth: 32, frameHeight: 48 });
        }

        let player;
        let platforms;
        let cursors;
        let checkZones;
        let particles;

        function create() {
            const scene = this;
            
            scene.add.image(scene.cameras.main.width / 2, scene.cameras.main.height / 2, 'sky').setScrollFactor(0).setAlpha(0.4);
            
            particles = scene.add.particles('particle');
            particles.createEmitter({
                speed: 100,
                scale: { start: 0.1, end: 0 },
                blendMode: 'ADD',
                alpha: 0.2,
                lifespan: 2000,
                frequency: 100
            });

            platforms = scene.physics.add.staticGroup();
            const story = caseData.story;
            if (story && story.stages) {
                story.stages.forEach(stage => {
                    stage.platforms.forEach(p => {
                        platforms.create(p.x + p.w / 2, p.y + p.h / 2, 'ground')
                            .setDisplaySize(p.w, p.h)
                            .setTint(0x1e293b)
                            .refreshBody();
                    });
                });
            }

            player = scene.physics.add.sprite(100, 450, 'player');
            player.setScale(1.5);
            player.setBounce(0.1);
            player.setCollideWorldBounds(false);
            player.setTint(0xe0f2fe);

            scene.anims.create({
                key: 'left',
                frames: scene.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
                frameRate: 12,
                repeat: -1
            });
            scene.anims.create({
                key: 'turn',
                frames: [{ key: 'player', frame: 4 }],
                frameRate: 20
            });
            scene.anims.create({
                key: 'right',
                frames: scene.anims.generateFrameNumbers('player', { start: 5, end: 8 }),
                frameRate: 12,
                repeat: -1
            });

            checkZones = scene.physics.add.staticGroup();
            if (story && story.stages) {
                story.stages.forEach((stage, idx) => {
                    const checkpoint = stage.checkpoint;
                    const zone = scene.add.zone(checkpoint.gate_x, 400, checkpoint.zone_width, 600);
                    scene.physics.add.existing(zone, true);
                    checkZones.add(zone);
                    zone.setData('stage', stage);

                    const colors = [0xff8888, 0x88ff88, 0x8888ff, 0xffff88];
                    const npc = scene.add.sprite(checkpoint.gate_x + 60, 450, 'npc_base');
                    npc.setScale(1.6);
                    npc.setTint(colors[idx % colors.length]);
                    npc.setFlipX(true);
                    
                    scene.tweens.add({
                        targets: npc,
                        alpha: 0.7,
                        duration: 1500,
                        yoyo: true,
                        repeat: -1
                    });
                });
            }

            scene.physics.add.collider(player, platforms);
            scene.physics.add.overlap(player, checkZones, (p, zone) => {
                const stage = zone.getData('stage');
                if (!zone.getData('triggered')) {
                    zone.setData('triggered', true);
                    isPausedRef.current = true;
                    player.setVelocity(0);
                    player.anims.play('turn');
                    onCheckpoint(stage);
                }
            });

            cursors = scene.input.keyboard.createCursorKeys();
            scene.cameras.main.startFollow(player, true, 0.08, 0.08);
            scene.cameras.main.setLerp(0.1, 0.1);
            scene.cameras.main.setBackgroundColor('#020617');

            telemetryRef.current.last_x = player.x;
        }

        function update(time, delta) {
            if (isPausedRef.current) return;

            const speed = 300;
            if (cursors.left.isDown) {
                player.setVelocityX(Phaser.Math.Linear(player.body.velocity.x, -speed, 0.1));
                player.anims.play('left', true);
                telemetryRef.current.backward_distance += Math.abs(player.x - telemetryRef.current.last_x);
            } else if (cursors.right.isDown) {
                player.setVelocityX(Phaser.Math.Linear(player.body.velocity.x, speed, 0.1));
                player.anims.play('right', true);
                telemetryRef.current.total_distance += Math.abs(player.x - telemetryRef.current.last_x);
            } else {
                player.setVelocityX(Phaser.Math.Linear(player.body.velocity.x, 0, 0.2));
                player.anims.play('turn');
            }

            if (cursors.up.isDown && player.body.touching.down) {
                player.setVelocityY(-650);
                telemetryRef.current.jumps++;
            }

            telemetryRef.current.total_play_ms += delta;
            if (player.body.velocity.x === 0 && player.body.velocity.y === 0) {
                telemetryRef.current.idle_ms += delta;
            }

            if (player.y > 1500) {
                telemetryRef.current.falls++;
                player.setPosition(100, 450);
                player.setVelocity(0);
            }

            telemetryRef.current.last_x = player.x;
        }

        const handleResize = () => {
            if (gameRef.current && gameContainerRef.current) {
                gameRef.current.scale.resize(
                    gameContainerRef.current.offsetWidth,
                    gameContainerRef.current.offsetHeight
                );
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (gameRef.current) {
                gameRef.current.destroy(true);
            }
        };
    }, [caseData]);

    return (
        <div 
            ref={gameContainerRef} 
            className="game-container"
            style={{ width: '100%', height: '100%', overflow: 'hidden' }}
        />
    );
});

export default PhaserGame;
